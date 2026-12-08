package Clinic.Booking.Repository;

import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.repository.MongoRepository;

import Clinic.Booking.Entities.AppointmentDetails;
import java.util.List;
import java.util.Set;




public interface AppointmentRepository extends MongoRepository<AppointmentDetails,String> {

    public List<AppointmentDetails> findByPatientMobile(String patientMobile);

    public Long countByDoctorMobile(String docMob);

    public List<AppointmentDetails> findByDoctorMobile(String docMob);
    List<AppointmentDetails> findByDoctorMobileAndAppointmentDate(
        String docMob,
        String appointmentDate
);


    

}
