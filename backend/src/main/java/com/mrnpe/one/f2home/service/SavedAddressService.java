package com.mrnpe.one.f2home.service;

import java.util.List;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mrnpe.one.exception.BadRequestException;
import com.mrnpe.one.exception.ResourceNotFoundException;
import com.mrnpe.one.f2home.dto.PlaceOrderRequest.Address;
import com.mrnpe.one.f2home.entity.AddressMode;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Transactional
@Service
public class SavedAddressService {
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    public record Details(
            @NotBlank @Size(max = 100) String house,
            @NotBlank @Size(max = 150) String street,
            @NotBlank @Size(max = 120) String office,
            @NotBlank @Size(max = 120) String district,
            @NotBlank @Size(max = 120) String state) {}

    public record SavedAddress(long id, String name, Address address, boolean defaultAddress, boolean selected, Details details) {}

    public SavedAddressService(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    public List<SavedAddress> list(Long customerId) {
        return jdbc.query("""
                select a.id, a.name, a.address, a.id = u.default_address_id as is_default, a.id = u.selected_address_id as selected, a.details
                from f2home_saved_addresses a join f2home_users u on u.id = a.customer_id
                where a.customer_id = ? and a.deleted_at is null order by a.id desc
                """, (row, index) -> new SavedAddress(row.getLong("id"), row.getString("name"),
                decode(row.getString("address")), row.getBoolean("is_default"), row.getBoolean("selected"), decodeDetails(row.getString("details"))), customerId);
    }

    public SavedAddress save(Long customerId, String name, Address address) {
        return store(customerId, null, name, address, null, false, false);
    }

    private void lock(Long customerId) {
        jdbc.queryForObject("select id from f2home_users where id = ? for update", Long.class, customerId);
    }

    public SavedAddress store(Long customerId, Long id, String name, Address address, Details details, boolean makeDefault, boolean select) {
        lock(customerId);
        if (address.mode() == AddressMode.MANUAL && (blank(address.line1()) || blank(address.city()) || blank(address.pincode()))) {
            throw new BadRequestException("Enter the street, town or city, and PIN code.");
        }
        if (!hasCoordinates(address)) throw new BadRequestException("Locate this address before saving it.");
        if (details != null && !List.of("Home", "Work", "Other").contains(name))
            throw new BadRequestException("Choose Home, Work or Other.");
        if (details != null) PhoneNumbers.normalize(address.contactPhone());
        String metadata = details == null ? null : encode(details);
        if (id == null) {
            id = jdbc.queryForObject("""
                    insert into f2home_saved_addresses (customer_id, name, address, details)
                    values (?, ?, cast(? as jsonb), cast(? as jsonb)) returning id
                    """, Long.class, customerId, name.strip(), encode(address), metadata);
        } else {
            find(customerId, id);
            jdbc.update("update f2home_saved_addresses set name=?, address=cast(? as jsonb), details=cast(? as jsonb) where id=?",
                    name.strip(), encode(address), metadata, id);
        }
        jdbc.update("update f2home_users set default_address_id=case when ? then ? else coalesce(default_address_id, ?) end, selected_address_id=case when ? then ? else selected_address_id end where id=?",
                makeDefault, id, id, select, id, customerId);
        final Long savedId = id;
        return list(customerId).stream().filter(entry -> savedId.equals(entry.id())).findFirst().orElseThrow();
    }

    public void update(Long customerId, Long id, Address address) {
        if (jdbc.update("""
                update f2home_saved_addresses set address = cast(? as jsonb) where customer_id = ? and id = ? and deleted_at is null
                """, encode(address), customerId, id) == 0) {
            throw new ResourceNotFoundException("Saved address not found.");
        }
    }

    public Address find(Long customerId, Long id) {
        return jdbc.query("""
                select address from f2home_saved_addresses where customer_id = ? and id = ? and deleted_at is null
                """, (row, index) -> decode(row.getString("address")), customerId, id).stream()
                .findFirst().orElseThrow(() -> new ResourceNotFoundException("Saved address not found."));
    }

    public void delete(Long customerId, Long id) {
        lock(customerId);
        find(customerId, id);
        jdbc.update("update f2home_saved_addresses set deleted_at=now() where id=?", id);
        Long fallback = jdbc.queryForObject("select min(id) from f2home_saved_addresses where customer_id=? and deleted_at is null", Long.class, customerId);
        jdbc.update("""
                update f2home_users set selected_address_id=case when selected_address_id=? then null else selected_address_id end,
                default_address_id=case when default_address_id=? then ? else default_address_id end where id=?
                """, id, id, fallback, customerId);
    }

    public void prefer(Long customerId, Long id, boolean asDefault) {
        lock(customerId);
        find(customerId, id);
        jdbc.update(asDefault ? "update f2home_users set default_address_id=? where id=?"
                : "update f2home_users set selected_address_id=? where id=?", id, customerId);
    }

    static boolean hasCoordinates(Address address) {
        return address.lat() != null && address.lng() != null
                && Math.abs(address.lat()) <= 90 && Math.abs(address.lng()) <= 180;
    }

    private static boolean blank(String value) { return value == null || value.isBlank(); }

    private Details decodeDetails(String value) {
        if (value == null) return null;
        try { return json.readValue(value, Details.class); }
        catch (JsonProcessingException ex) { throw new IllegalStateException("Invalid saved address details.", ex); }
    }

    private String encode(Object address) {
        try {
            return json.writeValueAsString(address);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not save the delivery address.");
        }
    }

    private Address decode(String address) {
        try {
            return json.readValue(address, Address.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not read the delivery address.");
        }
    }
}
