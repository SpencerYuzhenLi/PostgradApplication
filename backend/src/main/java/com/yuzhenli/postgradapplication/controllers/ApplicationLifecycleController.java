package com.yuzhenli.postgradapplication.controllers;

import com.yuzhenli.postgradapplication.services.ApplicationLifecycleService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
@RequestMapping("/api/lifecycle")
@ConditionalOnProperty(
        name = "app.lifecycle.enabled",
        havingValue = "true"
)
public class ApplicationLifecycleController {

    private final ApplicationLifecycleService lifecycleService;

    private final String shutdownToken;

    public ApplicationLifecycleController(
            ApplicationLifecycleService lifecycleService,

            @Value("${app.lifecycle.shutdown-token}")
            String shutdownToken
    ) {
        if (shutdownToken.isBlank()) {
            throw new IllegalStateException(
                    "Shutdown token is not configured."
            );
        }

        this.lifecycleService = lifecycleService;
        this.shutdownToken = shutdownToken;
    }

    @PostMapping("/heartbeat")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void heartbeat() {
        if (!lifecycleService.heartbeat()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Application is shutting down."
            );
        }
    }

    @PostMapping("/shutdown")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void shutdown(
            @RequestHeader(
                    value = "X-Shutdown-Token",
                    required = false
            )
            String suppliedToken
    ) {
        if (
                suppliedToken == null ||
                        !MessageDigest.isEqual(
                                suppliedToken.getBytes(
                                        StandardCharsets.UTF_8
                                ),
                                shutdownToken.getBytes(
                                        StandardCharsets.UTF_8
                                )
                        )
        ) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid shutdown token."
            );
        }

        lifecycleService.requestShutdown(
                "Manual shutdown requested"
        );
    }
}