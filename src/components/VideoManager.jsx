import { useEffect, useRef, useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, Play, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { extractYouTubeId, youtubeEmbedUrl, youtubeThumbnail, fetchYouTubeTitle } from '../utils/youtube'

export default function VideoManager({ phaseId }) {
  const { user } = useAuth()
  const [videos, setVideos] = useState([])
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [fetchingTitle, setFetchingTitle] = useState(false)
  const [titleWasFetched, setTitleWasFetched] = useState(false)
  const [openVideoId, setOpenVideoId] = useState(null)
  const fetchToken = useRef(0)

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

  // Auto-fetch the real video title from YouTube as soon as a valid link is pasted,
  // so the user doesn't have to type it in themselves.
  useEffect(() => {
    const id = extractYouTubeId(url)
    if (!id) {
      setFetchingTitle(false)
      return
    }
    if (title.trim() && !titleWasFetched) return

    const token = ++fetchToken.current
    setFetchingTitle(true)
    const timer = setTimeout(async () => {
      const fetched = await fetchYouTubeTitle(url)
      if (fetchToken.current !== token) return
      setFetchingTitle(false)
      if (fetched) {
        setTitle(fetched)
        setTitleWasFetched(true)
      }
    }, 350)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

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
      setTitleWasFetched(false)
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
    <div className="space-y-5">
      <form onSubmit={addVideo} className="bg-ink-800/60 rounded-xl p-4 space-y-3">
        <div className="grid sm:grid-cols-[1fr_auto] gap-3">
          <input
            type="url"
            required
            placeholder="Paste a YouTube link…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full min-w-0 bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none"
          />
          <div className="relative w-full sm:w-56">
            <input
              type="text"
              placeholder="Title (auto-fetched)"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                setTitleWasFetched(false)
              }}
              className="w-full bg-ink-800 border border-ink-600 rounded-lg pl-3 pr-8 py-2 text-sm text-paper-100 placeholder:text-paper-500 focus:border-amber-400 outline-none"
            />
            {fetchingTitle && (
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
            )}
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center gap-1.5 text-sm text-ink-950 font-medium bg-amber-400 hover:bg-amber-500 active:scale-[0.98] rounded-lg px-3 py-1.5 transition-all"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          Add video
        </button>
      </form>

      <ul className="grid sm:grid-cols-2 gap-4">
        {videos.map((v) => {
          const isOpen = openVideoId === v.id
          return (
            <li key={v.id} className="bg-ink-800/60 rounded-xl overflow-hidden group">
              <div className="relative aspect-video bg-ink-950">
                {isOpen && v.video_id ? (
                  <iframe
                    src={youtubeEmbedUrl(v.video_id)}
                    title={v.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : v.video_id ? (
                  <button
                    onClick={() => setOpenVideoId(v.id)}
                    className="w-full h-full block"
                    aria-label={`Play ${v.title}`}
                  >
                    <img
                      src={youtubeThumbnail(v.video_id)}
                      alt={v.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-ink-950/20 group-hover:bg-ink-950/40 transition-colors">
                      <span className="w-12 h-12 rounded-full bg-amber-400 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <Play className="w-5 h-5 text-ink-950 fill-ink-950 ml-0.5" strokeWidth={0} />
                      </span>
                    </span>
                    {v.completed && (
                      <span className="absolute top-2 right-2 flex items-center gap-1 text-[11px] font-mono bg-ink-950/80 text-amber-400 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> done
                      </span>
                    )}
                  </button>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-paper-500 font-mono px-4 text-center">
                    Couldn't detect a video ID from this link
                  </div>
                )}
              </div>

              <div className="p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-paper-100 font-medium leading-snug line-clamp-2">{v.title}</p>
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-paper-500 hover:text-teal-400 break-all line-clamp-1"
                    >
                      {v.url}
                    </a>
                  </div>
                  <button onClick={() => deleteVideo(v.id)} className="text-paper-500 hover:text-rose-400 shrink-0">
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                  <label className="flex items-center gap-1.5 text-xs text-paper-500 font-mono">
                    Minutes
                    <input
                      type="number"
                      min="0"
                      value={v.minutes_watched}
                      onChange={(e) => updateVideo(v.id, { minutes_watched: Number(e.target.value) })}
                      onFocus={(e) => e.target.select()}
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
              </div>
            </li>
          )
        })}
        {videos.length === 0 && (
          <li className="sm:col-span-2">
            <p className="text-sm text-paper-500">No videos added for this phase yet.</p>
          </li>
        )}
      </ul>
    </div>
  )
}
