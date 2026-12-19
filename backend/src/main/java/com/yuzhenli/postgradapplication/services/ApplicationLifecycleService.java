package com.yuzhenli.postgradapplication.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@ConditionalOnProperty(
        name = "app.lifecycle.enabled",
        havingValue = "true"
)
public class ApplicationLifecycleService {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    ApplicationLifecycleService.class
            );

    private final ConfigurableApplicationContext context;

    private final long inactivityTimeoutNanos;

    private boolean ready = false;

    private boolean shuttingDown = false;

    private long lastHeartbeat;

    public ApplicationLifecycleService(
            ConfigurableApplicationContext context,

            @Value("${app.lifecycle.inactivity-timeout}")
            Duration inactivityTimeout
    ) {
        this.context = context;

        this.inactivityTimeoutNanos =
                inactivityTimeout.toNanos();
    }

    @EventListener(ApplicationReadyEvent.class)
    public synchronized void onApplicationReady() {
        lastHeartbeat = System.nanoTime();
        ready = true;

        logger.info(
                "Application lifecycle monitoring enabled."
        );
    }

    public synchronized boolean heartbeat() {
        if (shuttingDown) {
            return false;
        }

        lastHeartbeat = System.nanoTime();

        return true;
    }

    @Scheduled(
            fixedDelayString =
                    "${app.lifecycle.check-interval}"
    )
    public synchronized void checkInactivity() {
        if (!ready || shuttingDown) {
            return;
        }

        long elapsed =
                System.nanoTime() - lastHeartbeat;

        if (elapsed >= inactivityTimeoutNanos) {
            requestShutdown(
                    "Inactivity timeout reached"
            );
        }
    }

    public synchronized void requestShutdown(
            String reason
    ) {
        if (shuttingDown) {
            return;
        }

        shuttingDown = true;

        logger.info(
                "Application shutdown requested: {}",
                reason
        );

        Thread shutdownThread = new Thread(
                context::close,
                "application-shutdown"
        );

        shutdownThread.start();
    }
}