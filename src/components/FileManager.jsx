import { useEffect, useRef, useState } from 'react'
import { FileText, Trash2, Upload, Download } from 'lucide-react'
import { supabase, FILES_BUCKET } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function FileManager({ phaseId }) {
  const { user } = useAuth()
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  async function load() {
    const { data } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', user.id)
      .eq('phase_id', phaseId)
      .order('uploaded_at', { ascending: false })
    setFiles(data ?? [])
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseId])

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const safeName = file.name.replace(/[^\w.\-]/g, '_')
    const storagePath = `${user.id}/phase-${phaseId}/${Date.now()}-${safeName}`

    const { error: uploadError } = await supabase.storage.from(FILES_BUCKET).upload(storagePath, file)
    if (!uploadError) {
      await supabase.from('files').insert({
        user_id: user.id,
        phase_id: phaseId,
        file_name: file.name,
        storage_path: storagePath,
        category: file.type === 'application/pdf' ? 'pdf' : 'material',
      })
      load()
    }
    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  async function downloadFile(f) {
    const { data } = await supabase.storage.from(FILES_BUCKET).createSignedUrl(f.storage_path, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  async function deleteFile(f) {
    setFiles((prev) => prev.filter((x) => x.id !== f.id))
    await supabase.storage.from(FILES_BUCKET).remove([f.storage_path])
    await supabase.from('files').delete().eq('id', f.id)
  }

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 w-fit text-sm text-ink-950 bg-amber-400 hover:bg-amber-500 rounded-lg px-3.5 py-2 cursor-pointer transition-colors">
        <Upload className="w-3.5 h-3.5" strokeWidth={2} />
        {uploading ? 'Uploading…' : 'Upload material or PDF'}
        <input ref={inputRef} type="file" onChange={handleUpload} disabled={uploading} className="hidden" />
      </label>

      <ul className="space-y-2">
        {files.map((f) => (
          <li key={f.id} className="flex items-center justify-between bg-ink-800/60 rounded-lg px-3.5 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-paper-500 shrink-0" strokeWidth={1.75} />
              <span className="text-sm text-paper-100 truncate">{f.file_name}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button onClick={() => downloadFile(f)} className="text-paper-500 hover:text-teal-400">
                <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button onClick={() => deleteFile(f)} className="text-paper-500 hover:text-rose-400">
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </li>
        ))}
        {files.length === 0 && <p className="text-sm text-paper-500">No files uploaded for this phase yet.</p>}
      </ul>
    </div>
  )
}
