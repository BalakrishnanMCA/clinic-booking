
package Clinic.Booking.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import Clinic.Booking.Dao.LoginDAO;
import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Entities.AppointmentDetails;
import Clinic.Booking.Repository.AppointmentRepository;
import Clinic.Booking.Repository.DoctorRepository;

@Service
public class DoctorService {
    private final DoctorRepository repository;
    private final AppointmentRepository appointmentRepository;
    private final MongoTemplate mongoTemplate;
   private final Logger log = LoggerFactory.getLogger(DoctorService.class);
    

    public DoctorService(DoctorRepository repository, AppointmentRepository appointmentRepository, MongoTemplate mongoTemplate) {
        this.repository = repository;
        this.appointmentRepository=appointmentRepository;
        this.mongoTemplate=mongoTemplate;
    }

    public ResponseEntity<String> checkDoctorRegistration(DoctorEntity entity) {

        if (entity == null || entity.getMobile() == null
                || !entity.getMobile().matches("\\d{10}")) {
            return ResponseEntity.badRequest()
                    .body("Please enter a valid 10-digit mobile number.");
        }

        DoctorEntity existingDoctor = repository.findByMobile(entity.getMobile());

        if (existingDoctor != null) {
            return ResponseEntity.badRequest()
                    .body("Doctor with this mobile number already exists.");
        }

        return ResponseEntity.ok("Doctor details validated.");
    }

    public ResponseEntity<String> saveVerifiedDoctor(DoctorEntity entity) {

    DoctorEntity existingDoctor = repository.findByMobile(entity.getMobile());

    if (existingDoctor != null) {
        return ResponseEntity.badRequest()
                .body("Doctor with this mobile number already exists.");
    }

    log.info("Doctor registration received");
    log.info("Mobile: {}", entity.getMobile());
    log.info("Password received: {}", entity.getPassword());

    entity.setMobileVerified(true);
    entity.setApproved(false);

    DoctorEntity savedDoctor = repository.save(entity);

    if (savedDoctor.getId() != null) {
        return ResponseEntity.ok(
                "Mobile verified. Doctor registration submitted successfully. Waiting for admin verification."
        );
    }

    return ResponseEntity.status(500)
            .body("Doctor registration failed.");
}

    public String getTotalAppointments(String docMob) {
        return appointmentRepository.countByDoctorMobile(docMob).toString();
    }

    public long getUniquePatientCount(String docMob) {

       Query query = new Query();
    query.addCriteria(
        Criteria.where("doctorMobile").is(docMob)
    );

    List<String> uniquePatients =mongoTemplate.findDistinct(
                                    query,
                            "patientMobile",
                        AppointmentDetails.class,
                        String.class
                        );

    return uniquePatients.size();
    }

    public Long getTotalEarnings(String docMob) {

        Long total=(long) 0;
        
        List<AppointmentDetails> details=appointmentRepository.findByDoctorMobile(docMob);

        if(details.isEmpty()){

            return (long) 0;

        }

        for (AppointmentDetails appointmentDetails : details) {

            total+= Long.parseLong(appointmentDetails.getConsultationFee()) ;
            
        }

        return total;


    }
    public ResponseEntity<String> verifyDoctorLogin(LoginDAO doctor) {

    if (doctor == null) {
        return ResponseEntity.status(401)
                .body("Invalid mobile number or password.");
    }

    String mobile = doctor.getMobileNumber();
    String password = doctor.getPassword();

    if (mobile == null || mobile.isBlank() ||
            password == null || password.isBlank()) {

        return ResponseEntity.status(401)
                .body("Invalid mobile number or password.");
    }

    DoctorEntity existingDoctor =
            repository.findByMobile(mobile);

    if (existingDoctor == null) {
        return ResponseEntity.status(401)
                .body("Invalid mobile number or password.");
    }

    // Doctor must be approved by admin
    if (!Boolean.TRUE.equals(existingDoctor.getApproved())) {
        return ResponseEntity.status(403)
                .body("Your registration is still waiting for admin verification.");
    }

    // Check password
    if (existingDoctor.getPassword() != null &&
            existingDoctor.getPassword().equals(password)) {

        return ResponseEntity.ok("Doctor login successful.");
    }

    return ResponseEntity.status(401)
            .body("Invalid mobile number or password.");
}

    public ResponseEntity<List<AppointmentDetails>> getTodayAppointmentList(String docMob) {
        
        String today = LocalDate.now().toString();

        List<AppointmentDetails> data =appointmentRepository.findByDoctorMobileAndAppointmentDate(docMob, today);

        

        return ResponseEntity.ok(data);
    }

    public ResponseEntity<String> markAppointmentComplete(String appointmentId) {
        
        AppointmentDetails appointment = appointmentRepository.findById(appointmentId).orElse(null);

        if (appointment != null) {
            appointment.setStatus("Completed");
            appointmentRepository.save(appointment);
            return ResponseEntity.ok("Appointment marked as completed.");
        } else {
            return ResponseEntity.badRequest().body("Appointment not found.");
        }
    }

    public ResponseEntity<List<AppointmentDetails>> getAllAppointmentList(String docMob) {
        
        return ResponseEntity.ok(appointmentRepository.findByDoctorMobile(docMob));
    }

    public ResponseEntity<AppointmentDetails> getAppointmentDetails(String appointmentId) {
        AppointmentDetails appointment = appointmentRepository.findById(appointmentId).orElse(null);
        if (appointment != null) {
            return ResponseEntity.ok(appointment);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    public ResponseEntity<String> completeConsultation(AppointmentDetails entity) {
        
        AppointmentDetails appointment = appointmentRepository.findById(entity.getId()).orElse(null);

        if (appointment != null) {
            appointment.setPrescription(entity.getPrescription());
            appointment.setDoctorNotes(entity.getDoctorNotes());
            appointment.setStatus("Completed");
            appointmentRepository.save(appointment);
            return ResponseEntity.ok("Consultation completed and details saved.");
        } else {
            return ResponseEntity.badRequest().body("Appointment not found.");
        }
    }

    public ResponseEntity<DoctorEntity> getDoctorProfile(String docMob) {
       
        DoctorEntity doctor = repository.findByMobile(docMob);

        if (doctor != null) {
            return ResponseEntity.ok(doctor);
        } else {
            return ResponseEntity.notFound().build();
        }
        
    }

    public ResponseEntity<DoctorEntity> updateProfile(DoctorEntity doctor) {
        
        System.out.println("Updating profile for doctor with mobile: " + doctor.getMobile());
        System.out.println("New Doctor Details: " + doctor);
        DoctorEntity existingDoctor = repository.findByMobile(doctor.getMobile());

        System.out.println("Existing Doctor: " + existingDoctor);

        if (existingDoctor != null) {
            // Update the fields of the existing doctor with the new values
            existingDoctor.setName(doctor.getName());
            existingDoctor.setEmail(doctor.getEmail());
            existingDoctor.setLicense(doctor.getLicense());
            existingDoctor.setExperience(doctor.getExperience());
            existingDoctor.setQualification(doctor.getQualification());
            existingDoctor.setSpecializations(doctor.getSpecializations());
            existingDoctor.setClinicName(doctor.getClinicName());
            existingDoctor.setClinicAddress(doctor.getClinicAddress());
            existingDoctor.setState(doctor.getState());
            existingDoctor.setGender(doctor.getGender());
            existingDoctor.setDistrict(doctor.getDistrict());
            existingDoctor.setCity(doctor.getCity());
            existingDoctor.setPincode(doctor.getPincode());
            existingDoctor.setConsultationFee(doctor.getConsultationFee());
            existingDoctor.setMapsLink(doctor.getMapsLink());


            return ResponseEntity.ok(repository.save(existingDoctor));
        } else {
            return ResponseEntity.notFound().build();
        }
    }







}
