package Clinic.Booking.Repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import Clinic.Booking.Entities.UserEntity;


public interface UserRepository extends MongoRepository<UserEntity, String> {

    public UserEntity findByMobileNumber(String mobileNumber);

}
