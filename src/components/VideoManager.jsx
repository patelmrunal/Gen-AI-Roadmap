import { useEffect, useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { extractYouTubeId, youtubeEmbedUrl } from '../utils/youtube'

export default function VideoManager({ phaseId }) {
  const { user } = useAuth()
  const [videos, setVideos] = useState([])
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [openVideoId, setOpenVideoId] = useState(null)

  async function load() {
    const { data } = await supabase
      .from('videos')
      .select('*')
      .eq('user_id', user.id)
      .eq('phase_id', phaseId)
      .order('added_at', { ascending: false })
    setVideos(data ?? [])
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseId])

  async function addVideo(e) {
    e.preventDefault()
    if (!url.trim()) return
    const video_id = extractYouTubeId(url)
    const { error } = await supabase.from('videos').insert({
      user_id: user.id,
      phase_id: phaseId,
      title: title.trim() || 'Untitled video',
      url: url.trim(),
      video_id,
      minutes_watched: 0,
      completed: false,
    })
    if (!error) {
      setUrl('')
      setTitle('')
      load()
    }
  }

  async function updateVideo(id, patch) {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)))
    await supabase.from('videos').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  }

  async function deleteVideo(id) {
    setVideos((prev) => prev.filter((v) => v.id !== id))
    await supabase.from('videos').delete().eq('id', id)
  }

  return (
    <div className="space-y-4">
      <form onSubmit={addVideo} className="bg-ink-800/60 rounded-lg p-4 space-y-3">
        <div className="grid sm:grid-cols-[1fr_auto] gap-3">
          <input
            type="url"
            required
            placeholder="Paste a YouTube link…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none"
          />
          <input
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full sm:w-56 bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none"
          />
        </div>
        <button
          type="submit"
          className="flex items-center gap-1.5 text-sm text-ink-950 bg-amber-400 hover:bg-amber-500 rounded-lg px-3 py-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          Add video
        </button>
      </form>

      <ul className="space-y-3">
        {videos.map((v) => (
          <li key={v.id} className="bg-ink-800/60 rounded-lg p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <button
                  onClick={() => setOpenVideoId(openVideoId === v.id ? null : v.id)}
                  className="text-sm text-paper-100 hover:text-amber-400 transition-colors text-left truncate block w-full"
                >
                  {v.title}
                </button>
                <a href={v.url} target="_blank" rel="noreferrer" className="text-xs text-paper-500 hover:text-teal-400 break-all">
                  {v.url}
                </a>
              </div>
              <button onClick={() => deleteVideo(v.id)} className="text-paper-500 hover:text-rose-400 shrink-0">
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>

            {openVideoId === v.id && v.video_id && (
              <div className="mt-3 aspect-video rounded-lg overflow-hidden bg-ink-950">
                <iframe
                  src={youtubeEmbedUrl(v.video_id)}
                  title={v.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className="flex items-center gap-4 mt-3">
              <label className="flex items-center gap-1.5 text-xs text-paper-500 font-mono">
                Minutes watched
                <input
                  type="number"
                  min="0"
                  value={v.minutes_watched}
                  onChange={(e) => updateVideo(v.id, { minutes_watched: Number(e.target.value) })}
                  className="w-16 bg-ink-800 border border-ink-600 rounded px-2 py-1 text-paper-100 focus:border-amber-400 outline-none"
                />
              </label>
              <button
                onClick={() => updateVideo(v.id, { completed: !v.completed })}
                className={`flex items-center gap-1.5 text-xs font-mono transition-colors ${
                  v.completed ? 'text-amber-400' : 'text-paper-500 hover:text-paper-300'
                }`}
              >
                {v.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                {v.completed ? 'Completed' : 'Mark complete'}
              </button>
            </div>
          </li>
        ))}
        {videos.length === 0 && <p className="text-sm text-paper-500">No videos added for this phase yet.</p>}
      </ul>
    </div>
  )
}
