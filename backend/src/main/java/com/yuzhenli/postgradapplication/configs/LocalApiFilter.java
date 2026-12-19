package com.yuzhenli.postgradapplication.configs;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

@Component
public class LocalApiFilter
        extends OncePerRequestFilter {

    private static final Set<String> ALLOWED_ORIGINS =
            Set.of(
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                    "http://localhost:8080",
                    "http://127.0.0.1:8080"
            );

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request
    ) {
        return !request.getRequestURI()
                .startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String origin =
                request.getHeader("Origin");

        String fetchSite =
                request.getHeader("Sec-Fetch-Site");

        if (
                "cross-site".equals(fetchSite) ||
                        (
                                origin != null &&
                                        !ALLOWED_ORIGINS.contains(origin)
                        )
        ) {
            response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "Cross-origin API request is not allowed."
            );

            return;
        }

        filterChain.doFilter(
                request,
                response
        );
    }
}