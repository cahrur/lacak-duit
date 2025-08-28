import { useState, useRef } from 'react'
import { Camera, Upload, FileText, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { transactionService } from '../services/transactionService'
import { formatCurrency } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import Header from '../components/Header'

const Scan = () => {
  const [image, setImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<any | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleScan = async () => {
    if (!image) {
      toast.error('Pilih gambar terlebih dahulu')
      return
    }
    try {
      setIsScanning(true)
      const base64Data = image.split(',')[1]
      const data = await transactionService.scanTransaction(base64Data)
      setResult(data)
      toast.success('Berhasil scan dokumen!')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Gagal scan dokumen')
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Scan" showBack />
      <div className="p-4 max-w-3xl mx-auto">
        <div className="card p-6">
          <div className="mb-4">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">Scan Dokumen Keuangan</h1>
            <p className="text-gray-600">Foto atau upload gambar dokumen keuangan (receipt, uang, kwitansi, dll) untuk otomatis ekstrak data transaksi</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
              {image ? (
                <img src={image} alt="Preview" className="max-h-60 object-contain" />
              ) : (
                <div className="text-center text-gray-500">
                  <FileText className="mx-auto mb-2" />
                  <p>Belum ada gambar dipilih</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-outline flex items-center justify-center gap-2"
                disabled={isUploading || isScanning}
              >
                <Upload size={18} /> Upload Gambar
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                onClick={handleScan}
                className="btn btn-primary flex items-center justify-center gap-2"
                disabled={!image || isScanning}
              >
                {isScanning ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                <span>{isScanning ? 'Memproses...' : 'Scan Dokumen'}</span>
              </button>
            </div>

            {result && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
                  <CheckCircle2 size={18} /> Hasil Scan
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-gray-500">Jumlah</div>
                    <div className="font-semibold">{formatCurrency(result.amount || 0)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Kategori</div>
                    <div className="font-semibold">{result.category || '-'}</div>
                  </div>
                  <div className="md:col-span-2">
                    <div className="text-gray-500">Deskripsi</div>
                    <div className="font-semibold">{result.description || '-'}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Tanggal</div>
                    <div className="font-semibold">{result.date || '-'}</div>
                  </div>
                </div>
              </div>
            )}

            {!result && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                <XCircle size={18} /> Belum ada hasil scan
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Scan
