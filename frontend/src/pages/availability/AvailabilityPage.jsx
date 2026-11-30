import { Header } from "../../components/Header";
import { useState, useEffect } from "react";
import axios from "axios";
import "./AvailabilityPage.css";

export function AvailabilityPage({ isLoginOpen, setIsLoginOpen, userId, setUserId, isUserDentist, setIsUserDentist }) {
    
    const today = new Date();
    const todayString = today.toISOString().split('T')[0]; // Format "YYYY-MM-DD"

    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth()); 
    const [selectedDate, setSelectedDate] = useState(todayString); 
    
    const [availabilitiesList, setAvailabilitiesList] = useState([]);
    const [currentAvailability, setCurrentAvailability] = useState(null);

    const [startTimeInput, setStartTimeInput] = useState("08:00");
    const [endTimeInput, setEndTimeInput] = useState("16:00");

    const timeOptions = [];
    for (let i = 6; i <= 22; i++) {
        const hour = String(i).padStart(2, '0');
        timeOptions.push(`${hour}:00`);
        timeOptions.push(`${hour}:30`);
    }

    useEffect(() => {
        if (!userId) return;

        const fetchAvailabilities = async () => {
            try {
                const response = await axios.get(`https://localhost:8443/api/v1/availabilities`, {
                    params: { 
                        idDentist: userId,
                        date: todayString 
                    },
                    withCredentials: true
                });
                
                setAvailabilitiesList(response.data);

                const found = response.data.find(item => item.day === selectedDate);
                setCurrentAvailability(found || null);

            } catch (error) {
                console.error("Błąd podczas pobierania availabilities:", error);
                setAvailabilitiesList([]);
                setCurrentAvailability(null);
            }
        };

        fetchAvailabilities();
    }, [userId, selectedDate, todayString]);

    const handleCreateAvailability = async (e) => {
        e.preventDefault();

        if (!userId) {
            alert("Musisz być zalogowany jako dentysta!");
            return;
        }

        try {
            const payload = {
                day: selectedDate,
                start_time: startTimeInput.length === 5 ? `${startTimeInput}:00` : startTimeInput,
                end_time: endTimeInput.length === 5 ? `${endTimeInput}:00` : endTimeInput,
                idDentist: Number(userId)
            };

            const response = await axios.post('https://localhost:8443/api/v1/availability', payload, {
                withCredentials: true
            });

            alert(`Pomyślnie dodano dostępność na dzień ${selectedDate}!`);
            
            const newAvailability = response.data;
            setCurrentAvailability(newAvailability);
            setAvailabilitiesList([...availabilitiesList, newAvailability]);

        } catch (error) {
            console.error("Błąd podczas dodawania dostępności:", error);
            alert("Nie udało się dodać dostępności.");
        }
    };

    const handleDeleteAvailability = async () => {
        if (!currentAvailability) return;

        try {
            const availId = currentAvailability.id || currentAvailability.Id;
            await axios.delete(`https://localhost:8443/api/v1/availabilities/${availId}`, {
                withCredentials: true
            });

            alert("Pomyślnie usunięto dostępność.");
            setAvailabilitiesList(availabilitiesList.filter(item => (item.id || item.Id) !== availId));
            setCurrentAvailability(null);

        } catch (error) {
            console.error("Błąd podczas usuwania dostępności:", error);
            alert("Nie udało się usunąć dostępności.");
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
            <title>Klinika name - Zarządzanie Dostępnością</title>
    
            <Header isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                userId={userId}
                setUserId={setUserId}
                isUserDentist={isUserDentist}
                setIsUserDentist={setIsUserDentist} />
    
            <div className="reservation-page">
                <div className="reservation-container">
                    
                    <div className="calendar-card">
                        <h3>Twój kalendarz pracy (Dentysta ID: {userId})</h3>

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
                                
                                const hasAvailability = availabilitiesList.some(av => av.day === dateString);
                                const isSelected = selectedDate === dateString;

                                return (
                                    <button
                                        key={dayNumber}
                                        className={`calendar-day ${isSelected ? 'selected' : ''} ${hasAvailability ? 'has-availability' : ''}`}
                                        onClick={() => setSelectedDate(dateString)}
                                    >
                                        {dayNumber}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="slots-card">
                        <h3>Zarządzanie dniem: <span className="selected-date-text">{selectedDate}</span></h3>
                        
                        {currentAvailability ? (
                            <div className="availability-info-box">
                                <p><strong>Status:</strong> Pracujesz w tym dniu</p>
                                <p><strong>Godziny pracy:</strong> {(currentAvailability.start_time || currentAvailability.Start_time || '').slice(0, 5)} - {(currentAvailability.end_time || currentAvailability.End_time || '').slice(0, 5)}</p>
                                <button className="btn-delete-reservation" onClick={handleDeleteAvailability}>
                                    Usuń dostępność
                                </button>
                            </div>
                        ) : (
                            <div className="availability-form-box">
                                <p className="no-reservation-text">Brak ustawionej dostępności w tym dniu.</p>
                                
                                <form onSubmit={handleCreateAvailability} className="availability-form">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Godzina rozpoczęcia</label>
                                            <select 
                                                value={startTimeInput} 
                                                onChange={(e) => setStartTimeInput(e.target.value)} 
                                                className="time-select"
                                            >
                                                {timeOptions.map(time => (
                                                    <option key={`start-${time}`} value={time}>{time}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Godzina zakończenia</label>
                                            <select 
                                                value={endTimeInput} 
                                                onChange={(e) => setEndTimeInput(e.target.value)} 
                                                className="time-select"
                                            >
                                                {timeOptions.map(time => (
                                                    <option key={`end-${time}`} value={time}>{time}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <button type="submit" className="slot-btn available">
                                        Dodaj dostępność
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </>
    );
}