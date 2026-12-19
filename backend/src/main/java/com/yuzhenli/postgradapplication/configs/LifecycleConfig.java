package com.yuzhenli.postgradapplication.configs;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
@ConditionalOnProperty(
        name = "app.lifecycle.enabled",
        havingValue = "true"
)
public class LifecycleConfig {
}