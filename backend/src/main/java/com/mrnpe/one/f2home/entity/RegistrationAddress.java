package com.mrnpe.one.f2home.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Embeddable
public class RegistrationAddress {
    @Column(name = "registration_pincode", length = 6)
    @Size(max = 6)
    @Pattern(regexp = "[1-9][0-9]{5}")
    private String pincode;

    @Column(name = "registration_street", length = 255)
    @Size(max = 255)
    private String street;

    @Column(name = "registration_landmark", length = 255)
    @Size(max = 255)
    private String landmark;

    @Column(name = "registration_postoffice", length = 120)
    @Size(max = 120)
    private String postOffice;

    @Column(name = "registration_district", length = 120)
    @Size(max = 120)
    private String district;

    @Column(name = "registration_state", length = 120)
    @Size(max = 120)
    private String state;

    public String getPincode() { return pincode; }
    public void setPincode(String value) { pincode = value; }

    public String getStreet() { return street; }
    public void setStreet(String value) { street = value; }

    public String getLandmark() { return landmark; }
    public void setLandmark(String value) { landmark = value; }

    public String getPostOffice() { return postOffice; }
    public void setPostOffice(String value) { postOffice = value; }

    public String getDistrict() { return district; }
    public void setDistrict(String value) { district = value; }

    public String getState() { return state; }
    public void setState(String value) { state = value; }
}
