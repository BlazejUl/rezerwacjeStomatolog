import { Header } from "../../components/Header"
import "./ProfilePage.css"
import { useNavigate } from "react-router"
import { useState } from "react";
import axios from "axios";

export function ProfilePage({ isLoginOpen, setIsLoginOpen, userId, setUserId,isUserDentist, setIsUserDentist }) {
    const [isEmailOpen, setIsEmailOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordRep, setPasswordRep] = useState('');
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);    
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const navigate = useNavigate();
    const handleLogOff = async () => {
            try{
            const response = await axios.post('https://localhost:8443/api/v1/logout')
            setUserId(null)
            setIsUserDentist(false)
            navigate("/")
            }
            catch(error){
                console.error("Błąd podczas wylogowania:", error);
            alert("Nie udało się wylogować. Spróbuj ponownie.");
            }

        } 
    const handleDeleteProfile = async () => {
            try{
            const response = await axios.delete(`https://localhost:8443/api/v1/auth/${userId}`)
            await axios.post('https://localhost:8443/api/v1/auth/logout')
            setUserId(null)
            navigate("/")
            }
            catch(error){
                console.error("Błąd podczas usuwania konta:", error);
            alert("Nie udało się usunąć kąta. Spróbuj ponownie.");
            }

        } 
    
    const handleChangeEmail = async () => {
            try{
            const response = await axios.put(`https://localhost:8443/api/v1/auth/${userId}/email`,{
                "Email": email
            })
            setEmail('')
            setIsEmailOpen(false)
            
            }
            catch(error){
                console.error("Błąd podczas wylogowania:", error);
            alert("Nie udało się wylogować. Spróbuj ponownie.");
            }

        }

    const handleChangePassword = async () => {
            try{
            if(!(password === passwordRep)){
                alert("hasła się nie zgadzają")
                return
            }
            const response = await axios.put(`https://localhost:8443/api/v1/auth/${userId}/password`,{
                "PasswordHash": password
            })
            setPassword('')
            setPasswordRep('')
            setIsPasswordOpen(false)
            
            }
            catch(error){
                console.error("Błąd podczas wylogowania:", error);
            alert("Nie udało się wylogować. Spróbuj ponownie.");
            }

        } 




    return (
        <>
            <title>Klinika name</title>

            <Header isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                userId={userId}
                setUserId={setUserId}
                isUserDentist={isUserDentist}
                setIsUserDentist={setIsUserDentist} />

            <div className="profile-page">
                <p className="text"></p>
                <div className="divider">
                    <button className="change-button"
                        onClick={() => {setIsEmailOpen(true)}}
                    >zmień email</button>
                </div>
                <div className="divider">
                    <button className="change-button"
                        onClick={() => {setIsPasswordOpen(true)}}
                    >zmień hasło</button>
                </div>
                <div className="divider">
                    <button className="change-button logOff-button" onClick={() => handleLogOff()}>wyloguj się</button>
                </div>
                <div className="divider">
                    <button className="change-button logOff-button" onClick={() => setIsDeleteOpen(true)}>usuń konto</button>
                </div>

                 {isEmailOpen && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h2>zmień email</h2>
                        <input 
                        type="text" 
                        placeholder="NewEmail" 
                        className="modal-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                         />

                        <div className="modal-actions">
                            <button className="btn-submit" onClick={() => { handleChangeEmail() }}>zmień email</button>

                            <button className="btn-close" onClick={() => setIsEmailOpen(false)}>
                                wróć
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isPasswordOpen && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h2>zmień hasło</h2>
                        <input 
                        type="password" 
                        placeholder="NewPassword" 
                        className="modal-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                         />
                        <input 
                        type="password" 
                        placeholder="RepeatNewPassword" 
                        className="modal-input"
                        value={passwordRep}
                        onChange={(e) => setPasswordRep(e.target.value)}
                         />

                        <div className="modal-actions">
                            <button className="btn-submit" onClick={() => { handleChangePassword() }}>zmień hasło</button>

                            <button className="btn-close" onClick={() => setIsPasswordOpen(false)}>
                                wróć
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isDeleteOpen && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h2>usuń konto</h2>

                        <div className="modal-actions">
                            <button className="btn-delete" onClick={() => { handleDeleteProfile()}}>usuń konto</button>

                            <button className="btn-submit" onClick={() => setIsDeleteOpen(false)}>
                                wróć
                            </button>
                        </div>
                    </div>
                </div>
            )}
            </div>

           
        </>
    )
}