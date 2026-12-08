package Clinic.Booking.Repository;

import Clinic.Booking.Entities.TimeSlotEntity;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface TimeSlotRepository extends MongoRepository<TimeSlotEntity, String> {

    Optional<TimeSlotEntity> findByDoctorMobileAndAppointmentDate(
            String doctorMobile,
            String appointmentDate
    );
}
