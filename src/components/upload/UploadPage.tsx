import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { uploadVideo } from '../../services/videoService'
import GalleryPicker from './GalleryPicker'
import RecordView from './RecordView'
import CaptionForm from './CaptionForm'

type Tab = 'record' | 'upload'

export default function UploadPage() {
  const { firebaseUser, profile } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('record')
  const [blob, setBlob] = useState<Blob | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handlePublish(caption: string) {
    if (!blob || !firebaseUser) return
    setBusy(true)
    setError('')
    setProgress(0)
    try {
      await uploadVideo({
        blob,
        userId: firebaseUser.uid,
        username: profile?.username || firebaseUser.displayName || 'user',
        caption,
        onProgress: setProgress,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
      setBusy(false)
      setProgress(null)
    }
  }

  function discard() {
    setBlob(null)
    setProgress(null)
    setError('')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-black px-5 pb-24 pt-6">
      <h1 className="mb-6 text-center text-xl font-bold">New post</h1>

      {!blob ? (
        <>
          <div className="mx-auto mb-8 flex rounded-full bg-white/10 p-1 text-sm">
            <button
              onClick={() => setTab('record')}
              className={`rounded-full px-5 py-2 font-medium transition ${
                tab === 'record' ? 'bg-rose-500' : 'text-white/60'
              }`}
            >
              Record
            </button>
            <button
              onClick={() => setTab('upload')}
              className={`rounded-full px-5 py-2 font-medium transition ${
                tab === 'upload' ? 'bg-rose-500' : 'text-white/60'
              }`}
            >
              Upload
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center">
            {tab === 'record' ? (
              <RecordView onRecorded={setBlob} />
            ) : (
              <GalleryPicker onPicked={setBlob} />
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center">
          {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
          <CaptionForm
            blob={blob}
            progress={progress}
            busy={busy}
            onPublish={handlePublish}
            onDiscard={discard}
          />
        </div>
      )}
    </div>
  )
}
