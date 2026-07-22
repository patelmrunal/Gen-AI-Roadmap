import { useEffect, useRef, useState } from 'react'
import { FileText, File, Image as ImageIcon, Trash2, Upload, Download, Eye, EyeOff } from 'lucide-react'
import { supabase, FILES_BUCKET } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg)$/i

function fileKind(f) {
  if (f.category === 'pdf' || /\.pdf$/i.test(f.file_name)) return 'pdf'
  if (IMAGE_EXT.test(f.file_name)) return 'image'
  return 'other'
}

export default function FileManager({ phaseId }) {
  const { user } = useAuth()
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [openId, setOpenId] = useState(null)
  const [previewUrls, setPreviewUrls] = useState({})
  const [loadingPreview, setLoadingPreview] = useState(null)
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
    setOpenId(null)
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

  async function getSignedUrl(f, expiresIn = 3600) {
    const { data } = await supabase.storage.from(FILES_BUCKET).createSignedUrl(f.storage_path, expiresIn)
    return data?.signedUrl ?? null
  }

  async function downloadFile(f) {
    const url = await getSignedUrl(f, 60)
    if (url) window.open(url, '_blank')
  }

  async function togglePreview(f) {
    if (openId === f.id) {
      setOpenId(null)
      return
    }
    if (!previewUrls[f.id]) {
      setLoadingPreview(f.id)
      const url = await getSignedUrl(f)
      setLoadingPreview(null)
      if (!url) return
      setPreviewUrls((prev) => ({ ...prev, [f.id]: url }))
    }
    setOpenId(f.id)
  }

  async function deleteFile(f) {
    setFiles((prev) => prev.filter((x) => x.id !== f.id))
    if (openId === f.id) setOpenId(null)
    await supabase.storage.from(FILES_BUCKET).remove([f.storage_path])
    await supabase.from('files').delete().eq('id', f.id)
  }

  return (
    <div className="space-y-5">
      <label className="flex items-center gap-2 w-fit text-sm text-ink-950 font-medium bg-amber-400 hover:bg-amber-500 active:scale-[0.98] rounded-lg px-3.5 py-2 cursor-pointer transition-all">
        <Upload className="w-3.5 h-3.5" strokeWidth={2} />
        {uploading ? 'Uploading…' : 'Upload material or PDF'}
        <input ref={inputRef} type="file" onChange={handleUpload} disabled={uploading} className="hidden" />
      </label>

      <ul className="grid sm:grid-cols-2 gap-4">
        {files.map((f) => {
          const kind = fileKind(f)
          const isOpen = openId === f.id
          const isLoading = loadingPreview === f.id
          const Icon = kind === 'pdf' ? FileText : kind === 'image' ? ImageIcon : File
          const canPreview = kind === 'pdf' || kind === 'image'

          return (
            <li key={f.id} className="bg-ink-800/60 rounded-xl overflow-hidden">
              {isOpen && kind === 'pdf' && previewUrls[f.id] && (
                <iframe src={previewUrls[f.id]} title={f.file_name} className="w-full h-[70vh] bg-paper-100" />
              )}
              {isOpen && kind === 'image' && previewUrls[f.id] && (
                <div className="w-full max-h-[70vh] overflow-auto bg-ink-950 flex items-center justify-center">
                  <img src={previewUrls[f.id]} alt={f.file_name} className="max-w-full" />
                </div>
              )}

              {!isOpen && (
                <button
                  onClick={() => canPreview && togglePreview(f)}
                  disabled={!canPreview}
                  className={`w-full aspect-[16/8] flex flex-col items-center justify-center gap-2 ${
                    kind === 'pdf'
                      ? 'bg-rose-400/10'
                      : kind === 'image'
                      ? 'bg-teal-400/10'
                      : 'bg-ink-800'
                  } ${canPreview ? 'cursor-pointer hover:brightness-110 transition-[filter]' : 'cursor-default'}`}
                >
                  <Icon
                    className={`w-10 h-10 ${
                      kind === 'pdf' ? 'text-rose-400' : kind === 'image' ? 'text-teal-400' : 'text-paper-500'
                    }`}
                    strokeWidth={1.5}
                  />
                  {canPreview && (
                    <span className="flex items-center gap-1.5 text-xs font-mono text-paper-300">
                      {isLoading ? (
                        'Loading preview…'
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.75} /> Click to preview
                        </>
                      )}
                    </span>
                  )}
                </button>
              )}

              <div className="flex items-center justify-between gap-3 px-3.5 py-3 border-t border-ink-700/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      kind === 'pdf' ? 'text-rose-400' : kind === 'image' ? 'text-teal-400' : 'text-paper-500'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="text-sm text-paper-100 truncate min-w-0">{f.file_name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {canPreview && (
                    <button
                      onClick={() => togglePreview(f)}
                      className="text-paper-500 hover:text-amber-400"
                      title={isOpen ? 'Hide preview' : 'Show preview'}
                    >
                      {isOpen ? (
                        <EyeOff className="w-3.5 h-3.5" strokeWidth={1.75} />
                      ) : (
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                      )}
                    </button>
                  )}
                  <button onClick={() => downloadFile(f)} className="text-paper-500 hover:text-teal-400" title="Download">
                    <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                  <button onClick={() => deleteFile(f)} className="text-paper-500 hover:text-rose-400" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
        {files.length === 0 && (
          <li className="sm:col-span-2">
            <p className="text-sm text-paper-500">No files uploaded for this phase yet.</p>
          </li>
        )}
      </ul>
    </div>
  )
}
