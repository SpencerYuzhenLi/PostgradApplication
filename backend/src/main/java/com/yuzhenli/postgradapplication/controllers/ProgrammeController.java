package com.yuzhenli.postgradapplication.controllers;

import com.yuzhenli.postgradapplication.dtos.ProgrammeDto;
import com.yuzhenli.postgradapplication.dtos.ProgrammeWriteDto;
import com.yuzhenli.postgradapplication.dtos.ProgrammeArchiveWriteDto;
import com.yuzhenli.postgradapplication.services.ProgrammeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/programmes")
@RequiredArgsConstructor
public class ProgrammeController {

    private final ProgrammeService programmeService;

    @GetMapping
    public List<ProgrammeDto> getAllProgrammes() {
        return programmeService.getAllProgrammes();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProgrammeDto createProgramme(
            @Valid @RequestBody ProgrammeWriteDto request
    ) {
        return programmeService.createProgramme(request);
    }

    @PutMapping("/{id}")
    public ProgrammeDto updateProgramme(
            @PathVariable Integer id,
            @Valid @RequestBody ProgrammeWriteDto request
    ) {
        return programmeService.updateProgramme(id, request);
    }

    @PatchMapping("/{id}/archive")
    public ProgrammeDto updateArchiveStatus(
            @PathVariable Integer id,
            @Valid @RequestBody
            ProgrammeArchiveWriteDto request
    ) {
        return programmeService
                .updateArchiveStatus(
                        id,
                        request.archived()
                );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProgramme(
            @PathVariable Integer id
    ) {
        programmeService.deleteProgramme(id);
    }
}
