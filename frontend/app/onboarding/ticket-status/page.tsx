'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Plane, Calendar } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function TicketStatusPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (!token || !userData) {
        router.push('/login')
        return
      }

      const userObj = JSON.parse(userData)
      
      // If user is not a traveler, redirect to dashboard
      if (userObj.userType !== 'traveler') {
        router.push('/dashboard')
        return
      }

      // Set user immediately so page can render
      setUser(userObj)

      // Optionally check if ticket status is already set
      // But don't block rendering if API call fails
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/${userObj._id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )
        
        // If ticket status is already set, redirect to dashboard
        if (response.data.profile?.ticketStatus) {
          router.push('/dashboard')
          return
        }
      } catch (error) {
        // Continue to show the page even if fetch fails
        // User can still select their ticket status
      }
    }

    fetchUserProfile()
  }, [router])

  const handleTicketStatus = async (status: 'booked' | 'not_booked') => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')
      const userObj = JSON.parse(userData || '{}')

      // Update user profile with ticket status
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/${userObj._id}/profile`,
        {
          profile: {
            ticketStatus: status,
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      // Update user in localStorage with updated profile
      const updatedUser = { ...userObj, profile: response.data.profile }
      localStorage.setItem('user', JSON.stringify(updatedUser))

      toast.success('Ticket status saved!')
      // Redirect to verification as part of onboarding
      router.push('/onboarding/verification')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save ticket status. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 mb-4">
            <Plane className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Welcome to FlyBuddy, {user.name}!
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Let's get started. Have you already booked your ticket?
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Already Booked Option */}
            <button
              onClick={() => handleTicketStatus('booked')}
              disabled={isLoading}
              className="group relative p-8 border-2 border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-4 bg-green-100 rounded-full group-hover:bg-green-200 transition-colors">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  I've Already Booked
                </h3>
                <p className="text-sm text-gray-600">
                  I have my flight ticket and I'm ready to find a travel companion
                </p>
              </div>
            </button>

            {/* Going to Book Option */}
            <button
              onClick={() => handleTicketStatus('not_booked')}
              disabled={isLoading}
              className="group relative p-8 border-2 border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-4 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  I'm Going to Book
                </h3>
                <p className="text-sm text-gray-600">
                  I'm planning to book a ticket and looking for a travel companion
                </p>
              </div>
            </button>
          </div>

          {isLoading && (
            <div className="mt-6 text-center">
              <p className="text-gray-600">Saving your preference...</p>
            </div>
          )}
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-500">
            You can update this information later in your profile settings
          </p>
        </div>
      </div>
    </div>
  )
}

