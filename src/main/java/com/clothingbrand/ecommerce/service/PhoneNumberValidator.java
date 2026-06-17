package com.clothingbrand.ecommerce.service;

import com.google.i18n.phonenumbers.NumberParseException;
import com.google.i18n.phonenumbers.PhoneNumberUtil;
import com.google.i18n.phonenumbers.Phonenumber.PhoneNumber;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class PhoneNumberValidator {

    private final PhoneNumberUtil phoneNumberUtil = PhoneNumberUtil.getInstance();

    public boolean isValid(String phoneNumberStr, String defaultRegion) {
        try {
            PhoneNumber phoneNumber = phoneNumberUtil.parse(phoneNumberStr, defaultRegion);
            return phoneNumberUtil.isValidNumber(phoneNumber);
        } catch (NumberParseException e) {
            log.error("Failed to parse phone number: {}", phoneNumberStr, e);
            return false;
        }
    }

    public String format(String phoneNumberStr, String defaultRegion) {
        try {
            PhoneNumber phoneNumber = phoneNumberUtil.parse(phoneNumberStr, defaultRegion);
            return phoneNumberUtil.format(phoneNumber, PhoneNumberUtil.PhoneNumberFormat.E164);
        } catch (NumberParseException e) {
            log.error("Failed to parse phone number for formatting: {}", phoneNumberStr, e);
            throw new IllegalArgumentException("Invalid phone number format");
        }
    }
}
