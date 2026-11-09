package uliasz.blazej.backend.service;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uliasz.blazej.backend.database.entity.DentistAvailability;
import uliasz.blazej.backend.database.entity.Reservation;
import uliasz.blazej.backend.database.repository.DentistAvailabilityRepository;
import uliasz.blazej.backend.database.repository.ReservationRepository;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final DentistAvailabilityRepository dentistAvailabilityRepository;

    ReservationService(ReservationRepository reservationRepository, DentistAvailabilityRepository dentistAvailabilityRepository){
        this.reservationRepository = reservationRepository;
        this.dentistAvailabilityRepository = dentistAvailabilityRepository;
    }

    @Transactional
    public Integer addReservationSafely(Reservation reservation){
        return reservationRepository.saveReservation(reservation.getIdDentistAvailability(),
                reservation.getIdPatient(),reservation.getStart(),reservation.getEnd());

    }

    public Optional<Reservation> getLatestValidReservationForPatient(Integer idPatient) {
        List<Reservation> reservations = reservationRepository.findAllByIdPatient(idPatient);

        if (reservations.isEmpty()) {
            return Optional.empty();
        }

        record ReservationWithDate(Reservation reservation, LocalDate date) {}

        Optional<ReservationWithDate> latestValid = reservations.stream()
                .map(reservation -> {
                    Optional<DentistAvailability> availability = dentistAvailabilityRepository.findById(reservation.getIdDentistAvailability());
                    return availability.map(av -> new ReservationWithDate(reservation, av.getDay())).orElse(null);
                })
                .filter(Objects::nonNull)
                .max(Comparator.comparing(ReservationWithDate::date));

        if (latestValid.isEmpty()) {
            return Optional.empty();
        }

        ReservationWithDate target = latestValid.get();
        LocalDate today = LocalDate.now();

        if (target.date().isBefore(today)) {
            return Optional.empty();
        }

        return Optional.of(target.reservation());
    }
}

