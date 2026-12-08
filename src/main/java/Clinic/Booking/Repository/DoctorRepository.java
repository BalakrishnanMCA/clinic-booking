package Clinic.Booking.Repository;

import java.util.ArrayList;
import java.util.List;


import org.springframework.data.mongodb.repository.MongoRepository;

import Clinic.Booking.Entities.DoctorEntity;


public interface DoctorRepository extends MongoRepository<DoctorEntity, String> {

    public DoctorEntity findByMobile(String mobile);

    public ArrayList<DoctorEntity> findBySpecializations(String specialization);

    List<DoctorEntity> findBySpecializationsAndDistrictAndApprovedTrue(String specialization, String district);

    List<DoctorEntity> findByMobileVerifiedTrueAndApprovedFalse();

}
