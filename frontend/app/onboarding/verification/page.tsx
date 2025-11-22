'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, FileText, Camera, Upload, CheckCircle, ArrowRight } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function OnboardingVerificationPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [verificationStatus, setVerificationStatus] = useState<string>('not_submitted')
  const [formData, setFormData] = useState({
    idDocument: '',
    idDocumentType: 'passport',
    photo: '',
    addressProof: '',
    backgroundCheck: '',
  })

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (!token || !userData) {
        router.push('/login')
        return
      }

      const userObj = JSON.parse(userData)
      setUser(userObj)

      // Check verification status
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/verification/status`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )

        const status = response.data.verification?.status || 'not_submitted'
        setVerificationStatus(status)

        // If approved, redirect to dashboard
        if (status === 'approved') {
          toast.success('Your account is already verified!')
          router.push('/dashboard')
          return
        }

        // If pending, show message but allow viewing (they can go to dashboard)
        if (status === 'pending') {
          // Don't redirect, but show that it's pending
          // User can still view the form or go to dashboard
        }

        // If verification documents exist, pre-fill form
        if (response.data.verification?.documents) {
          setFormData({
            idDocument: response.data.verification.documents.idDocument || '',
            idDocumentType: response.data.verification.documents.idDocumentType || 'passport',
            photo: response.data.verification.documents.photo || '',
            addressProof: response.data.verification.documents.addressProof || '',
            backgroundCheck: response.data.verification.documents.backgroundCheck || '',
          })
        }
      } catch (error) {
        console.error('Failed to fetch verification status:', error)
        // Continue to show the page even if fetch fails
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [router])

  const handleFileChange = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value }
      console.log('Form data updated:', updated) // Debug log
      return updated
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.idDocument || !formData.photo) {
      toast.error('ID document and photo are required')
      return
    }

    // Log the data being submitted for debugging
    console.log('Submitting verification data:', formData)

    setIsSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/verification/submit`,
        { documents: formData },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      console.log('Verification submitted successfully:', response.data)
      toast.success('Verification documents submitted successfully!')
      
      // Update local state with submitted data
      setVerificationStatus('pending')
      
      // Redirect to dashboard after successful submission
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } catch (error: any) {
      console.error('Failed to submit verification:', error)
      console.error('Error response:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to submit verification. Please check your input and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 mb-4">
            <Shield className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Verify Your Identity
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            To ensure safety and build trust, we need to verify your identity. This is a required step.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {verificationStatus === 'pending' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-yellow-800">
                Your verification is under review. You can update your documents below if needed.
              </p>
            </div>
          )}

          {verificationStatus === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 font-semibold mb-2">
                Your verification was rejected. Please review and resubmit your documents.
              </p>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Required Documents
            </h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <div className="bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <span className="text-primary-600 font-bold">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Identity Document</h4>
                  <p className="text-gray-600 text-sm">
                    Passport, Driver's License, or National ID
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <span className="text-primary-600 font-bold">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">Profile Photo</h4>
                  <p className="text-gray-600 text-sm">
                    A clear, recent photo of yourself
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="inline mr-2" size={18} />
                ID Document Type *
              </label>
              <select
                value={formData.idDocumentType}
                onChange={(e) => setFormData({ ...formData, idDocumentType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                required
              >
                <option value="passport">Passport</option>
                <option value="drivers_license">Driver's License</option>
                <option value="national_id">National ID</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="idDocument" className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="inline mr-2" size={18} />
                ID Document URL/Path *
              </label>
              <input
                id="idDocument"
                type="text"
                name="idDocument"
                value={formData.idDocument}
                onChange={(e) => {
                  const value = e.target.value
                  setFormData((prev) => ({ ...prev, idDocument: value }))
                }}
                placeholder="Enter URL or file path to your ID document (e.g., https://example.com/id.jpg or /path/to/id.pdf)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none"
                required
                autoComplete="off"
              />
              <p className="text-xs text-gray-500 mt-1">
                Note: In production, this would be a file upload. For now, enter a URL or path.
              </p>
              {formData.idDocument && (
                <p className="text-xs text-green-600 mt-1">
                  ✓ Document URL entered: {formData.idDocument.substring(0, 50)}{formData.idDocument.length > 50 ? '...' : ''}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-2">
                <Camera className="inline mr-2" size={18} />
                Profile Photo URL/Path *
              </label>
              <input
                id="photo"
                type="text"
                name="photo"
                value={formData.photo}
                onChange={(e) => {
                  const value = e.target.value
                  setFormData((prev) => ({ ...prev, photo: value }))
                }}
                placeholder="Enter URL or file path to your photo (e.g., https://example.com/photo.jpg)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none"
                required
                autoComplete="off"
              />
              {formData.photo && (
                <p className="text-xs text-green-600 mt-1">
                  ✓ Photo URL entered: {formData.photo.substring(0, 50)}{formData.photo.length > 50 ? '...' : ''}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address Proof URL/Path (Optional)
              </label>
              <input
                type="text"
                value={formData.addressProof}
                onChange={(e) => handleFileChange('addressProof', e.target.value)}
                placeholder="Enter URL or file path to address proof"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Check URL/Path (Optional)
              </label>
              <input
                type="text"
                value={formData.backgroundCheck}
                onChange={(e) => handleFileChange('backgroundCheck', e.target.value)}
                placeholder="Enter URL or file path to background check"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  'Submitting...'
                ) : (
                  <>
                    <Upload className="mr-2" size={20} />
                    Submit for Verification
                    <ArrowRight className="ml-2" size={20} />
                  </>
                )}
              </button>
            </div>

            <div className="text-center pt-4">
              <p className="text-sm text-gray-500">
                Your documents will be reviewed by our team. You'll be notified once verification is complete.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

