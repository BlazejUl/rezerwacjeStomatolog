import { Header } from "../../components/Header";
import { useState, useEffect } from "react";
import axios from "axios";
import "./ReservationPage.css";

export function ReservationPage({ isLoginOpen, setIsLoginOpen, userId, setUserId, isUserDentist, setIsUserDentist }) {
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split('T')[0];

    const [currentYear, setCurrentYear] = useState(tomorrow.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(tomorrow.getMonth()); 
    const [selectedDate, setSelectedDate] = useState(tomorrowString); 
    
    const [dentists, setDentists] = useState([]);
    const [selectedDentistId, setSelectedDentistId] = useState('');
    const [availabilityData, setAvailabilityData] = useState(null);
    const [bookedHours, setBookedHours] = useState([]);

    const [availabilitiesList, setAvailabilitiesList] = useState([]);
    const [activeHours, setActiveHours] = useState(['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']);

    const [userReservation, setUserReservation] = useState(null);

    useEffect(() => {
        const fetchDentists = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/v1/dentists', {
                    withCredentials: true
                });
                setDentists(response.data);
                if (response.data.length > 0) {
                    setSelectedDentistId(response.data[0].id || response.data[0].Id);
                }
            } catch (error) {
                console.error("Błąd podczas pobierania list dentystów:", error);
            }
        };

        fetchDentists();
    }, []);

    useEffect(() => {
        const fetchUserReservation = async () => {
            if (!userId) {
                setUserReservation(null);
                return;
            }

            try {
                const response = await axios.get(`http://localhost:8080/api/v1/reservation`, {
                    params: { idPatient: userId },
                    withCredentials: true
                });

                const resData = response.data;
                if (resData && resData.idDentistAvailability) {
                    const availResponse = await axios.get(`http://localhost:8080/api/v1/availabilities/${resData.idDentistAvailability}`, {
                        withCredentials: true
                    });

                    const availData = availResponse.data;
                    const dentistId = availData.idDentist || availData.IdDentist;
                    const dentistObj = dentists.find(d => (d.id || d.Id) == dentistId);

                    setUserReservation({
                        reservationId: resData.id || resData.Id,
                        date: availData.day, 
                        time: (resData.start || resData.Start || '').slice(0, 5),
                        dentistName: dentistObj ? (dentistObj.name || dentistObj.Name) : 'Dentysta'
                    });
                }
            } catch (error) {
                setUserReservation(null);
            }
        };

        fetchUserReservation();
    }, [userId, dentists]);

    useEffect(() => {
        if (!selectedDentistId) return;

        const fetchAvailabilities = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/api/v1/availabilities`, {
                    params: { 
                        idDentist: selectedDentistId,
                        date: tomorrowString
                    },
                    withCredentials: true
                });
                
                setAvailabilitiesList(response.data);

                const currentAvailability = response.data.find(item => item.day === selectedDate);

                if (currentAvailability) {
                    setAvailabilityData(currentAvailability);

                    if (currentAvailability.start_time && currentAvailability.end_time) {
                        const startTimeStr = currentAvailability.start_time.slice(0, 5);
                        const endTimeStr = currentAvailability.end_time.slice(0, 5);

                        const startHour = parseInt(startTimeStr.split(':')[0], 10);
                        const endHour = parseInt(endTimeStr.split(':')[0], 10);
                        
                        const generatedHours = [];
                        for (let h = startHour; h <= endHour; h++) {
                            generatedHours.push(`${String(h).padStart(2, '0')}:00`);
                        }
                        setActiveHours(generatedHours);
                    }

                    const availabilityId = currentAvailability.id;
                    if (availabilityId) {
                        fetchReservations(availabilityId);
                    } else {
                        setBookedHours([]);
                    }
                } else {
                    setAvailabilityData(null);
                    setActiveHours([]);
                    setBookedHours([]);
                }

            } catch (error) {
                console.error("Błąd podczas pobierania availabilities:", error);
                setAvailabilitiesList([]);
                setAvailabilityData(null);
                setBookedHours([]);
            }
        };

        fetchAvailabilities();
    }, [selectedDentistId, selectedDate]);

    const fetchReservations = async (availabilityId) => {
        try {
            const response = await axios.get(`http://localhost:8080/api/v1/reservations/${availabilityId}`, {
                withCredentials: true
            });

            const hours = response.data.map(item => {
                const rawTime = item.start || item.Start;
                return rawTime ? rawTime.slice(0, 5) : '';
            });
            
            setBookedHours(hours);
        } catch (error) {
            console.error("Błąd podczas pobierania rezerwacji:", error);
            setBookedHours([]);
        }
    };

    const handleBookAppointment = async (time) => {
        if (!userId) {
            alert("Musisz się zalogować, aby zarezerwować wizytę!");
            setIsLoginOpen(true);
            return;
        }

        if (userReservation) {
            alert("Masz już aktywną rezerwację! Nie możesz zarezerwować kolejnej wizyty, dopóki nie usuń obecnej.");
            return;
        }

        if (!selectedDentistId) {
            alert("Wybierz najpierw dentystę!");
            return;
        }
        const getEndTime = (startTime) => {
            const [hours, minutes] = startTime.split(':');
            const nextHour = parseInt(hours, 10) + 1;
            return `${String(nextHour).padStart(2, '0')}:${minutes}`;
        };

        try {
            const response = await axios.post('http://localhost:8080/api/v1/reservations', {
                idPatient: userId,
                idDentist: selectedDentistId,
                start: time,
                end: getEndTime(time),
                idDentistAvailability: availabilityData?.id
            }, {
                withCredentials: true
            });

            alert(`Pomyślnie zarezerwowano wizytę na dzień ${selectedDate} o godzinie ${time}!`);
            
            setBookedHours([...bookedHours, time]);

            const dentistObj = dentists.find(d => (d.id || d.Id) == selectedDentistId);
            setUserReservation({
                reservationId: response.data?.id || response.data?.Id || Date.now(),
                date: selectedDate,
                time: time,
                dentistName: dentistObj ? (dentistObj.name || dentistObj.Name) : 'Dentysta'
            });

        } catch (error) {
            console.error("Błąd podczas rezerwacji:", error);
            alert("Nie udało się zarezerwować wizyty. Ten termin może być już zajęty.");
        }
    };

    const handleDeleteReservation = async () => {
        if (!userReservation) return;

        try {
            await axios.delete(`http://localhost:8080/api/v1/reservation/${userReservation.reservationId}`, {
                withCredentials: true
            });

            alert("Pomyślnie usunięto rezerwację.");

            setBookedHours(bookedHours.filter(h => h !== userReservation.time));
            setUserReservation(null);
        } catch (error) {
            console.error("Błąd podczas usuwania rezerwacji:", error);
            alert("Nie udało się usunąć rezerwacji.");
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
            <title>Klinika name - Rezerwacje</title>
    
            <Header isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                userId={userId}
                setUserId={setUserId}
                isUserDentist={isUserDentist}
                setIsUserDentist={setIsUserDentist} />
    
            <div className="reservation-page">
                <div className="reservation-container">
                    
                    <div className="calendar-card">
                        
                        <div className="user-reservation-box">
                            <h4>Twoja rezerwacja:</h4>
                            {userReservation ? (
                                <div className="reservation-info">
                                    <p><strong>{userReservation.dentistName}</strong></p>
                                    <p>Data: {userReservation.date} | Godz: {userReservation.time}</p>
                                    <button className="btn-delete-reservation" onClick={handleDeleteReservation}>
                                        Usuń rezerwację
                                    </button>
                                </div>
                            ) : (
                                <p className="no-reservation-text">Brak aktywnych rezerwacji.</p>
                            )}
                        </div>

                        <div className="dentist-select-container">
                            <label htmlFor="dentist-select">Wybierz dentystę:</label>
                            <select 
                                id="dentist-select"
                                className="dentist-select-input"
                                value={selectedDentistId}
                                onChange={(e) => setSelectedDentistId(e.target.value)}
                            >
                                {dentists.map((dentist) => (
                                    <option key={dentist.id || dentist.Id} value={dentist.id || dentist.Id}>
                                        {dentist.name || dentist.Name || `Dentysta #${dentist.id || dentist.Id}`}
                                    </option>
                                ))}
                            </select>
                        </div>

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
                                
                                const isAvailableDay = availabilitiesList.some(av => av.day === dateString);
                                const isSelected = selectedDate === dateString;

                                return (
                                    <button
                                        key={dayNumber}
                                        className={`calendar-day ${isSelected ? 'selected' : ''} ${!isAvailableDay ? 'disabled-day' : ''}`}
                                        disabled={!isAvailableDay}
                                        onClick={() => {
                                            if (isAvailableDay) {
                                                setSelectedDate(dateString);
                                            }
                                        }}
                                    >
                                        {dayNumber}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="slots-card">
                        <h3>Dostępne terminy na dzień: <span className="selected-date-text">{selectedDate}</span></h3>
                        
                        <div className="slots-grid">
                            {activeHours.map((time) => {
                                const isBooked = bookedHours.includes(time);

                                return (
                                    <button
                                        key={time}
                                        className={`slot-btn ${isBooked ? 'booked' : 'available'}`}
                                        disabled={isBooked}
                                        onClick={() => handleBookAppointment(time)}
                                    >
                                        {time} {isBooked ? '(Zajęte)' : '(Wolne)'}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}