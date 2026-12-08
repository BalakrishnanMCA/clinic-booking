package Clinic.Booking.Service;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import Clinic.Booking.Entities.DoctorEntity;
import Clinic.Booking.Repository.DoctorRepository;

@Service
public class AdminService {

    private static final String ADMIN_USERNAME = "root";
    private static final String ADMIN_PASSWORD = "root1234";

    private final DoctorRepository doctorRepository;
    private final SmsService smsService;

    public AdminService(DoctorRepository doctorRepository, SmsService smsService) {
        this.doctorRepository = doctorRepository;
        this.smsService = smsService;
    }

    public boolean authenticate(String username, String password) {
        return ADMIN_USERNAME.equals(username) && ADMIN_PASSWORD.equals(password);
    }

    public List<DoctorEntity> getPendingDoctors() {
        return doctorRepository.findByMobileVerifiedTrueAndApprovedFalse();
    }

    public ResponseEntity<String> approveDoctor(String doctorId) {
        Optional<DoctorEntity> optionalDoctor = doctorRepository.findById(doctorId);

        if (optionalDoctor.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        DoctorEntity doctor = optionalDoctor.get();

        if (!Boolean.TRUE.equals(doctor.getMobileVerified())) {
            return ResponseEntity.badRequest()
                    .body("Doctor mobile number has not been verified.");
        }

        doctor.setApproved(true);
        doctorRepository.save(doctor);

        try {
            smsService.sendDoctorApprovalSms(doctor.getMobile(), doctor.getName());
        } catch (Exception exception) {
            return ResponseEntity.ok(
                    "Doctor approved successfully, but the notification SMS could not be sent.");
        }

        return ResponseEntity.ok("Doctor approved successfully and SMS notification sent.");
    }
}
