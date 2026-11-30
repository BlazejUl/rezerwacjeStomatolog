import { Header } from "../../components/Header";
import { useState, useEffect } from "react";
import axios from "axios";
import "./VisitPage.css"; 

export function VisitPage({ isLoginOpen, setIsLoginOpen, userId, setUserId, isUserDentist, setIsUserDentist }) {
    
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth()); 
    const [selectedDate, setSelectedDate] = useState(todayString); 
    

    const [reservationsList, setReservationsList] = useState([]);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [patientData, setPatientData] = useState(null);
    const [notesList, setNotesList] = useState([]);
    const [newNoteContent, setNewNoteContent] = useState("");

    useEffect(() => {
        if (!userId) return;

        const fetchReservations = async () => {
            try {

                const response = await axios.get(`https://localhost:8443/api/v1/reservations`, {
                    params: { 
                        idDentist: userId,
                        date: selectedDate 
                    },
                    withCredentials: true
                });
                
                setReservationsList(response.data);

                setSelectedReservation(null);
                setPatientData(null);
                setNotesList([]);

            } catch (error) {
                console.error("Błąd podczas pobierania rezerwacji:", error);
                setReservationsList([]);
            }
        };

        fetchReservations();
    }, [userId, selectedDate]);


    useEffect(() => {
        if (!selectedReservation) return;

        const fetchDetails = async () => {
            try {
                const patientId = selectedReservation.idPatient || selectedReservation.IdPatient;
                const reservationId = selectedReservation.id || selectedReservation.Id;


                if (patientId) {
                    const patientRes = await axios.get(`https://localhost:8443/api/v1/patients/${patientId}`, {
                        withCredentials: true
                    });
                    setPatientData(patientRes.data);
                }


                const notesRes = await axios.get(`https://localhost:8443/api/v1/reservations/${reservationId}/notes`, {
                    withCredentials: true
                });
                setNotesList(notesRes.data);

            } catch (error) {
                console.error("Błąd podczas pobierania szczegółów wizyty:", error);
                setNotesList([]);
            }
        };

        fetchDetails();
    }, [selectedReservation]);


    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNoteContent.trim() || !selectedReservation) return;

        try {
            const reservationId = selectedReservation.id || selectedReservation.Id;
            const payload = {
                content: newNoteContent,
                idDentist: userId,
                idReservation: reservationId
            };

            const response = await axios.post(`https://localhost:8443/api/v1/reservations/${reservationId}/notes`, payload, {
                withCredentials: true
            });

            setNotesList([...notesList, response.data]);
            setNewNoteContent("");
        } catch (error) {
            console.error("Błąd podczas dodawania notatki:", error);
            alert("Nie udało się dodać notatki.");
        }
    };

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => {
        let day = new Date(year, month, 1).getDay();
        return day === 0 ? 6 : day - 1;
    };

    const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
    const daysNames = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];

    const totalDays = getDaysInMonth(currentYear, currentMonth);
    const startDay = getFirstDayOfMonth(currentYear, currentMonth);

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    return (
        <>
            <title>Klinika name - Wizyty i Notatki</title>
    
            <Header isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                userId={userId}
                setUserId={setUserId}
                isUserDentist={isUserDentist}
                setIsUserDentist={setIsUserDentist} />
    
            <div className="reservation-page">
                <div className="reservation-container">
                    
                    <div className="calendar-card">
                        <h3>Wizyty pacjentów (Dentysta ID: {userId})</h3>

                        <div className="calendar-header">
                            <button onClick={handlePrevMonth} className="cal-nav-btn">&lt;</button>
                            <h2>{monthNames[currentMonth]} {currentYear}</h2>
                            <button onClick={handleNextMonth} className="cal-nav-btn">&gt;</button>
                        </div>

                        <div className="calendar-grid-header">
                            {daysNames.map((d, index) => (
                                <div key={index} className="day-name">{d}</div>
                            ))}
                        </div>

                        <div className="calendar-grid">
                            {Array.from({ length: startDay }).map((_, index) => (
                                <div key={`empty-${index}`} className="calendar-day empty"></div>
                            ))}

                            {Array.from({ length: totalDays }).map((_, index) => {
                                const dayNumber = index + 1;
                                const formattedMonth = String(currentMonth + 1).padStart(2, '0');
                                const formattedDay = String(dayNumber).padStart(2, '0');
                                const dateString = `${currentYear}-${formattedMonth}-${formattedDay}`;
                                
                                const isSelected = selectedDate === dateString;
                                const isToday = dateString === todayString;

                                return (
                                    <button
                                        key={dayNumber}
                                        className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today-highlight' : ''}`}
                                        onClick={() => setSelectedDate(dateString)}
                                    >
                                        {dayNumber}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="slots-card">
                        <h3>Wizyty na dzień: <span className="selected-date-text">{selectedDate}</span></h3>

                        {selectedReservation ? (
                            <div className="visit-details-section">
                                <button className="back-btn" onClick={() => setSelectedReservation(null)}>
                                    &larr; Powrót do listy wizyt
                                </button>

                                <div className="patient-header-box">
                                    <h4>Pacjent: {patientData?.name || patientData?.Name || `Pacjent #${selectedReservation.idPatient || selectedReservation.IdPatient}`}</h4>
                                    <p>Godzina: {(selectedReservation.start || selectedReservation.Start || '').slice(0, 5)}</p>
                                </div>

                                <div className="notes-container">
                                    <h5>Notatki dentystów:</h5>
                                    {notesList.length > 0 ? (
                                        notesList.map((note, idx) => (
                                            <div key={note.id || idx} className="note-card">
                                                <p className="note-content">{note.content || note.Content}</p>
                                                <div className="note-footer">
                                                    <span>Autor: {note.dentistName || note.DentistName || `Dentysta #${note.idDentist || ''}`}</span>
                                                    <span>{note.date || note.Date || ''}</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="no-reservation-text">Brak notatek dla tej wizyty.</p>
                                    )}
                                </div>

                                <form onSubmit={handleAddNote} className="note-form">
                                    <textarea 
                                        rows="3"
                                        placeholder="Wpisz nową notatkę..."
                                        value={newNoteContent}
                                        onChange={(e) => setNewNoteContent(e.target.value)}
                                        required
                                        className="note-textarea"
                                    ></textarea>
                                    <button type="submit" className="slot-btn available">
                                        Dodaj notatkę
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="reservations-list-box">
                                {reservationsList.length > 0 ? (
                                    <div className="vertical-reservations-grid">
                                        {reservationsList.map((res) => {
                                            const timeStart = (res.start || res.Start || '').slice(0, 5);
                                            const timeEnd = (res.end || res.End || '').slice(0, 5);
                                            return (
                                                <div 
                                                    key={res.id || res.Id} 
                                                    className="reservation-item-card"
                                                    onClick={() => setSelectedReservation(res)}
                                                >
                                                    <span className="res-time">{timeStart} - {timeEnd}</span>
                                                    <span className="res-patient-info">Pacjent ID: {res.idPatient || res.IdPatient}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="no-reservation-text">Brak rezerwacji na ten dzień.</p>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </>
    );
}