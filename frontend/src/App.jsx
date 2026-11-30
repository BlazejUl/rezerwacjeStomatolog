import { useState } from 'react'
import { Routes, Route } from 'react-router'
import { HomePage } from './pages/home/HomePage'
import { ProfilePage } from './pages/profile/ProfilePage'
import { ReservationPage } from './pages/reservation/ReservationPage'
import './App.css'
import { AvailabilityPage } from './pages/availability/AvailabilityPage'
import { VisitPage } from './pages/visit/VisitPage'

function App() {
  const [isUserDentist, setIsUserDentist] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [userId, setUserId] = useState(null)

  return (
   <Routes>
    <Route index path="/" element={<HomePage isLoginOpen={isLoginOpen} 
      setIsLoginOpen={setIsLoginOpen}
      userId={userId}
      setUserId={setUserId} 
      isUserDentist={isUserDentist}
      setIsUserDentist={setIsUserDentist}
      />}  />

      <Route index path="/profile" element={<ProfilePage isLoginOpen={isLoginOpen} 
      setIsLoginOpen={setIsLoginOpen}
      userId={userId}
      setUserId={setUserId}
      isUserDentist={isUserDentist}
      setIsUserDentist={setIsUserDentist}
      />}  />

      <Route index path="/reservation" element={<ReservationPage isLoginOpen={isLoginOpen} 
      setIsLoginOpen={setIsLoginOpen}
      userId={userId}
      setUserId={setUserId}
      isUserDentist={isUserDentist}
      setIsUserDentist={setIsUserDentist}
      />}  />

      <Route index path="/availability" element={<AvailabilityPage isLoginOpen={isLoginOpen} 
      setIsLoginOpen={setIsLoginOpen}
      userId={userId}
      setUserId={setUserId}
      isUserDentist={isUserDentist}
      setIsUserDentist={setIsUserDentist}
      />}  />

      <Route index path="/visit" element={<VisitPage isLoginOpen={isLoginOpen} 
      setIsLoginOpen={setIsLoginOpen}
      userId={userId}
      setUserId={setUserId}
      isUserDentist={isUserDentist}
      setIsUserDentist={setIsUserDentist}
      />}  />


   </Routes>
  )
}

export default App
