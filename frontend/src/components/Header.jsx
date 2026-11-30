import { Link } from 'react-router'
import './header.css'
import { useState } from 'react'
import axios from 'axios'

export function Header({ isLoginOpen, setIsLoginOpen, userId, setUserId, isUserDentist, setIsUserDentist }) {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [pesel, setPesel] = useState('');
    const [authView, setAuthView] = useState('login');
    const params = new URLSearchParams();
    params.append('email', email);
    params.append('password', password);

    const handleSignUp = async () => {
        if (!email || !password || !name || !pesel) {
            alert("Proszę uzupełnić wszystkie pola (imię, PESEL, email i hasło)!");
            return;
        }

        try {
            const response = await axios.post('https://localhost:8443/api/v1/auth/register/patient', {
                email: email,          
                password: password,
                name: name,
                PESEL: pesel          
            });

            console.log("Rejestracja pacjenta udana:", response.data);
            
            setUserId(response.data.id);
            setIsLoginOpen(false);
            setAuthView('login');
            
            setEmail('');
            setPassword('');
            setName('');
            setPesel('');

        } catch (error) {
            console.error("Błąd podczas rejestracji pacjenta:", error);
            alert("Nie udało się zarejestrować. Spróbuj ponownie.");
        }
    }

    const handleDoctorSignUp = async () => {
        if (!email || !password || !name) {
            alert("Proszę uzupełnić wszystkie pola (imię, email i hasło)!");
            return;
        }

        try {
            const response = await axios.post('https://localhost:8443/api/v1/auth/register/dentist', {
                email: email,          
                password: password,
                name: name
            });

            console.log("Rejestracja lekarza udana:", response.data);
            
            setUserId(response.data.id);
            setIsUserDentist(true);
            setIsLoginOpen(false);
            setAuthView('login');
            
            setEmail('');
            setPassword('');
            setName('');
            setPesel('');

        } catch (error) {
            console.error("Błąd podczas rejestracji lekarza:", error);
            alert("Nie udało się zarejestrować lekarza. Spróbuj ponownie.");
        }
    }

    const handleLogin = async () => {
    if (!email || !password) {
        alert("Proszę uzupełnić email i hasło!");
        return;
    }

    try {
        const response = await axios.post('https://localhost:8443/api/v1/login', params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded' 
            },
            withCredentials: true 
        });

        if (response.data.status === 401){
            setUserId(null);
            alert("Nie udało się zalogować. Spróbuj ponownie.");
        } else {
            console.log("Logowanie udane, pobieram ID użytkownika...");
            
            let userId = null;

            try {
                const patientResponse = await axios.get('https://localhost:8443/api/v1/patient/email', {
                    params: { email: email },
                    withCredentials: true
                });

                console.log("Dane pacjenta:", patientResponse.data);
                userId = patientResponse.data.id; 

            } catch (patientError) {
                console.log("Nie znaleziono pacjenta z tym emailem, sprawdzam lekarza...");
                
                try {
                    const doctorResponse = await axios.get('https://localhost:8443/api/v1/dentist/email', {
                        params: { email: email },
                        withCredentials: true
                    });

                    console.log("Dane lekarza:", doctorResponse.data);
                    userId = doctorResponse.data.id;
                    setIsUserDentist(true)

                } catch (doctorError) {
                    console.error("Nie znaleziono również lekarza:", doctorError);
                }
            }

            if (userId) {
                setUserId(userId); 
                setIsLoginOpen(false);
                setEmail('');
                setPassword('');
            } else {
                alert("Zalogowano, ale nie odnaleziono profilu użytkownika w bazie.");
            }
        }

    } catch (error) {
        console.error("Błąd podczas logowania lub pobierania danych:", error);
        alert("Nie udało się zalogować. Spróbuj ponownie.");
    }
}

    const handleCloseModal = () => {
        setIsLoginOpen(false);
        setAuthView('login');
        setEmail('');
        setPassword('');
        setName('');
        setPesel('');
    }

    return (
        <div className="header">
            <div className="left-section">
                <Link to="/" className="header-link">
                    <img className="logo" src="/logo.png" />
                    <img className="mobile-logo" src="/logo.png" />
                </Link>
            </div>

            <div className="middle-section"></div>

            <div className="right-section">
                <Link className="reservation-link header-link"
                    to={isUserDentist ? "/availability" : "/reservation"}
                    onClick={(e) => {
                        if (!userId) {
                            e.preventDefault();
                            setIsLoginOpen(true);
                            setAuthView('login');
                        }
                    }}>
                    <span className="header-text">
                        {isUserDentist ? "Dostępność" : "Rezerwacje"}
                    </span>
                </Link>

                {isUserDentist && (
                        <Link className="reservation-link header-link"
                            to="/visit"
                            onClick={(e) => {
                                if (!userId) {
                                    e.preventDefault();
                                    setIsLoginOpen(true);
                                    setAuthView('login');
                                }
                            }}>
                            <span className="header-text">Wizyty</span>
                        </Link>
                )}

                <Link
                    className="profile-link header-link"
                    to="/profile"
                    onClick={(e) => {
                        if (!userId) {
                            e.preventDefault();
                            setIsLoginOpen(true);
                            setAuthView('login');
                        }
                    }}>
                    <span>Konto</span>
                </Link>
            </div>

            {isLoginOpen && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h2>
                            {authView === 'login' && "Login"}
                            {authView === 'patient' && "Rejestracja pacjenta"}
                            {authView === 'doctor' && "Rejestracja lekarza"}
                        </h2>

                        {authView === 'patient' && (
                            <>
                                <input 
                                    type="text" 
                                    placeholder="Imię" 
                                    className="modal-input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                                <input 
                                    type="text" 
                                    placeholder="PESEL" 
                                    className="modal-input"
                                    value={pesel}
                                    onChange={(e) => setPesel(e.target.value)}
                                />
                            </>
                        )}

                        {authView === 'doctor' && (
                            <input 
                                type="text" 
                                placeholder="Imię" 
                                className="modal-input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        )}

                        <input 
                            type="text" 
                            placeholder="Email" 
                            className="modal-input email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input 
                            type="password" 
                            placeholder="Hasło" 
                            className="modal-input password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)} 
                        />

                        <div className="modal-actions">
                            {authView === 'login' && (
                                <>
                                    <button className="btn-submit" onClick={handleLogin}>Logowanie</button>
                                    <button className="btn-submit" onClick={() => setAuthView('patient')}>Rejestracja</button>
                                    <button className="btn-close" onClick={handleCloseModal}>Wróć</button>
                                </>
                            )}

                            {authView === 'patient' && (
                                <>
                                    <button className="btn-submit" onClick={handleSignUp}>Zarejestruj się</button>
                                    <button className="btn-close" onClick={() => setAuthView('login')}>Wróć do logowania</button>
                                    <button className="btn-text-link" onClick={() => setAuthView('doctor')}>Zarejestruj lekarza</button>
                                </>
                            )}

                            {authView === 'doctor' && (
                                <>
                                    <button className="btn-submit" onClick={handleDoctorSignUp}>Zarejestruj lekarza</button>
                                    <button className="btn-close" onClick={() => setAuthView('login')}>Wróć do logowania</button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}