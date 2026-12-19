package com.yuzhenli.postgradapplication.dtos;

import java.util.List;

public record RefereeDetailsDto(
        Integer id,
        String name,
        String email,
        List<RefereeProgrammeAssignmentDto> programmes
) {
}
