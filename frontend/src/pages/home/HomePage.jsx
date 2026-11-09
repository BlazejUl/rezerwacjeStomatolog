import { useState } from "react";
import axios from "axios";
import { Header } from "../../components/Header";
import './HomePage.css';

export function HomePage({ isLoginOpen, setIsLoginOpen, userId, setUserId,isUserDentist,setIsUserDentist }) {


    

    return (
        <>
            <title>Klinika name</title>

            <Header isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                userId={userId}
                setUserId={setUserId}
                isUserDentist={isUserDentist}
                setIsUserDentist={setIsUserDentist} />

            <div className="home-page">
                <div className="hero-content">
                    <h1>WITAMY W KLINICE</h1>
                    <p>Zaloguj się lub zarejestruj, aby zobaczyć dostępne terminy dentystów</p>
                </div>
            </div>
        </>
    )
}