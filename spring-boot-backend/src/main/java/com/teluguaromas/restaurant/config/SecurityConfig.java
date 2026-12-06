package com.teluguaromas.restaurant.config;

import com.teluguaromas.restaurant.model.Admin;
import com.teluguaromas.restaurant.repository.AdminRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;
import java.util.UUID;

@Configuration
@EnableWebSecurity
public class SecurityConfig implements WebMvcConfigurer {
    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    @Value("${app.upload-dir:./uploads}")
    private String uploadDir;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/menu/**", "/food/**", "/orders/**", "/api/orders/**", "/api/menu/**", "/css/**", "/js/**", "/images/**", "/uploads/**").permitAll()
                .requestMatchers("/admin/login").permitAll()
                .requestMatchers("/admin/**", "/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/admin/login")
                .loginProcessingUrl("/admin/login")
                .defaultSuccessUrl("/admin/dashboard", true)
                .failureUrl("/admin/login?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/admin/logout")
                .logoutSuccessUrl("/menu")
                .permitAll()
            )
            .csrf(csrf -> csrf.ignoringRequestMatchers("/api/orders/**"));

        return http.build();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDir).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }

    @Bean
    public CommandLineRunner bootstrapAdminUser(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:admin}") String adminUsername,
            @Value("${app.admin.initial-password:}") String configuredPassword) {
        return args -> {
            if (adminRepository.count() == 0) {
                String rawPassword = (configuredPassword != null && !configuredPassword.isBlank())
                        ? configuredPassword
                        : UUID.randomUUID().toString().replace("-", "").substring(0, 14);
                Admin admin = new Admin();
                admin.setUsername(adminUsername);
                admin.setFullName("Telugu Aromas Manager");
                admin.setRole("ROLE_ADMIN");
                admin.setPasswordHash(passwordEncoder.encode(rawPassword));
                adminRepository.save(admin);

                if (configuredPassword == null || configuredPassword.isBlank()) {
                    log.warn("No ADMIN_INITIAL_PASSWORD set. Generated one-time bootstrap password for '{}': {}", adminUsername, rawPassword);
                }
            }
        };
    }
}
