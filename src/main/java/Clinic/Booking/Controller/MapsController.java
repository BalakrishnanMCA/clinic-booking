package Clinic.Booking.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import Clinic.Booking.Service.MapsService;

@RestController
@RequestMapping("/maps")
public class MapsController {

    private final MapsService mapsService;

    public MapsController(MapsService mapsService) {
        this.mapsService = mapsService;
    }

    @GetMapping("/coordinates")
    public String getCoordinates(@RequestParam String link) {
        String coordinates = mapsService.getCoordinates(link);
        
        return coordinates != null ? coordinates : "Location not found";
    }
}
