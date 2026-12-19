package com.yuzhenli.postgradapplication.controllers;

import com.yuzhenli.postgradapplication.dtos.RefereeDetailsDto;
import com.yuzhenli.postgradapplication.dtos.RefereeWriteDto;
import com.yuzhenli.postgradapplication.services.RefereeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/referees")
@RequiredArgsConstructor
public class RefereeController {

    private final RefereeService refereeService;

    @GetMapping
    public List<RefereeDetailsDto> getAll() {
        return refereeService.getAllReferees();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RefereeDetailsDto createReferee(
            @RequestBody RefereeWriteDto request
    ) {
        return refereeService
                .createReferee(request);
    }

    @PutMapping("/{id}")
    public RefereeDetailsDto updateReferee(
            @PathVariable Integer id,
            @RequestBody RefereeWriteDto request
    ) {
        return refereeService
                .updateReferee(
                        id,
                        request
                );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReferee(
            @PathVariable Integer id
    ) {
        refereeService.deleteReferee(id);
    }
}