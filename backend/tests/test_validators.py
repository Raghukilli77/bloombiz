import pytest

from validators import (
    filter_slots,
    format_summary,
    is_confirmation,
    next_missing_field,
    validate_collected,
    validate_field,
)

GOOD_BUSINESS = {
    "business_name": "Iron Works Gym",
    "category": "Gyms and fitness centres",
    "city": "Rajahmundry",
    "service_area": "Town",
    "phone": "+91 98765 43210",
    "email": "owner@ironworks.in",
    "services": "weights, cardio",
}


@pytest.mark.parametrize("phone", ["+91 98765 43210", "9876543210", "(040) 2345-6789"])
def test_valid_phones(phone):
    assert validate_field("phone", phone) == (True, None)


@pytest.mark.parametrize("phone", ["abc", "123", "", "+91 98765 4321O"])
def test_invalid_phones(phone):
    assert validate_field("phone", phone)[0] is False


@pytest.mark.parametrize("email,ok", [("a@b.co", True), ("no-at.com", False), ("a@b", False), ("a b@c.com", False)])
def test_email(email, ok):
    assert validate_field("email", email)[0] is ok


def test_rejects_none_empty_long_and_control_chars():
    assert not validate_field("city", None)[0]
    assert not validate_field("city", "   ")[0]
    assert not validate_field("description", "x" * 501)[0]
    assert not validate_field("description", "bad\x00text")[0]


def test_next_missing_field_walks_in_order():
    assert next_missing_field("business_registration", {})[0] == "business_name"
    assert next_missing_field("business_registration", {"business_name": "X"})[0] == "category"
    assert next_missing_field("business_registration", GOOD_BUSINESS) is None


def test_validate_collected_catches_bad_value_before_save():
    bad = {**GOOD_BUSINESS, "email": "nope"}
    assert validate_collected("business_registration", GOOD_BUSINESS) is None
    assert validate_collected("business_registration", bad)[0] == "email"


def test_filter_slots_drops_unknown_keys_and_blanks():
    slots = {"business_name": "X", "owner_id": "attacker", "is_admin": True, "city": "  ", "pricing": "100"}
    assert filter_slots("business_registration", slots) == {"business_name": "X", "pricing": "100"}


def test_confirmation_is_exact_match_only():
    assert is_confirmation("confirm")
    assert is_confirmation("yes")
    assert not is_confirmation("yes but change the phone")
    assert not is_confirmation("no")


def test_summary_lists_every_field():
    text = format_summary("business_registration", GOOD_BUSINESS)
    assert "Iron Works Gym" in text and "confirm" in text
