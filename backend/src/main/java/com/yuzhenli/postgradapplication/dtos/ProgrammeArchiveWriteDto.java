package com.yuzhenli.postgradapplication.dtos;

import jakarta.validation.constraints.NotNull;

public record ProgrammeArchiveWriteDto(

        @NotNull(message = "is required")
        Boolean archived

) {
}