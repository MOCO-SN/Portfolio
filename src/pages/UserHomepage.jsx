import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import '../styles/userHomepage.css';

export default function UserHomepage() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });

  useEffect(() => {
    document.title = 'Homepage';
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const loggedInUserId = localStorage.getItem('loggedInUserId');
      if (!loggedInUserId) return;

      try {
        const docRef = doc(db, 'users', loggedInUserId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || user?.email || '',
          });
        }
      } catch (error) {
        console.error('Error getting document:', error);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem('loggedInUserId');
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error Signing out:', error);
    }
  };

  return (
    <div className="user-homepage-page">
      <h1>Welcome to the Homepage</h1>
      <div className="info-row">
        First Name: <span id="loggedUserFName">{userData.firstName}</span>
      </div>
      <div className="info-row">
        Last Name: <span id="loggedUserLName">{userData.lastName}</span>
      </div>
      <div className="info-row">
        Email: <span id="loggedUserEmail">{userData.email}</span>
      </div>
      <button id="logout" type="button" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}
