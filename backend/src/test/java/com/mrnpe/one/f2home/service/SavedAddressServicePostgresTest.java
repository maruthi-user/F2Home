package com.mrnpe.one.f2home.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mrnpe.one.exception.ResourceNotFoundException;
import com.mrnpe.one.f2home.dto.PlaceOrderRequest.Address;
import com.mrnpe.one.f2home.entity.AddressMode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.SingleConnectionDataSource;

import static org.junit.jupiter.api.Assertions.*;

class SavedAddressServicePostgresTest {
    @Test
    @EnabledIfEnvironmentVariable(named = "ADDRESS_TEST_JDBC_URL", matches = ".+")
    void managesIndependentDefaultsAndSelectionWithinCustomerAccount() {
        var source = new SingleConnectionDataSource(System.getenv("ADDRESS_TEST_JDBC_URL"),
                System.getenv("PGUSER"), System.getenv("PGPASSWORD"), true);
        try {
            var jdbc = new JdbcTemplate(source);
            jdbc.execute("create temporary table f2home_users (id bigint primary key, default_address_id bigint, selected_address_id bigint)");
            jdbc.execute("create temporary table f2home_saved_addresses (id bigserial primary key, customer_id bigint, name text, address jsonb, details jsonb, deleted_at timestamptz)");
            jdbc.update("insert into f2home_users(id) values (1),(2)");
            var book = new SavedAddressService(jdbc, new ObjectMapper());
            var address = new Address(AddressMode.MANUAL, "Guntur", "1, Main Road", null,
                    "Guntur", "522001", 16.3, 80.4, "Recipient", "9876543210", "Ring the bell", true);
            var details = new SavedAddressService.Details("1", "Main Road", "Guntur", "Guntur", "Andhra Pradesh");
            var home = book.store(1L, null, "Home", address, details, false, true);
            var work = book.store(1L, null, "Work", address, details, false, false);
            assertTrue(home.defaultAddress() && home.selected());
            book.prefer(1L, work.id(), true);
            assertTrue(book.list(1L).stream().anyMatch(entry -> entry.id() == home.id() && entry.selected() && !entry.defaultAddress()));
            assertThrows(ResourceNotFoundException.class, () -> book.prefer(2L, home.id(), false));
            assertThrows(ResourceNotFoundException.class, () -> book.delete(2L, home.id()));
            var edited = book.store(1L, work.id(), "Other", address, details, false, true);
            assertTrue(edited.selected() && edited.defaultAddress());
            assertEquals(details, edited.details());
            assertEquals("Ring the bell", edited.address().note());
            book.delete(1L, work.id());
            assertThrows(ResourceNotFoundException.class, () -> book.find(1L, work.id()));
            assertEquals(1, book.list(1L).size());
            assertTrue(book.list(1L).get(0).defaultAddress());
            assertEquals(1, jdbc.queryForObject("select count(*) from f2home_saved_addresses where deleted_at is not null", Integer.class));
        } finally {
            source.destroy();
        }
    }
}
