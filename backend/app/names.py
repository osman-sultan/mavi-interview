"""Turns PokéAPI names such as "mr-mime" into the names people know."""

import unicodedata

# Everything else reads correctly once hyphens become spaces.
EXCEPTIONS = {
    "nidoran-f": "Nidoran♀",
    "nidoran-m": "Nidoran♂",
    "farfetchd": "Farfetch'd",
    "sirfetchd": "Sirfetch'd",
    "mr-mime": "Mr. Mime",
    "mr-rime": "Mr. Rime",
    "mime-jr": "Mime Jr.",
    "flabebe": "Flabébé",
    "type-null": "Type: Null",
    "ho-oh": "Ho-Oh",
    "porygon-z": "Porygon-Z",
    "jangmo-o": "Jangmo-o",
    "hakamo-o": "Hakamo-o",
    "kommo-o": "Kommo-o",
    "wo-chien": "Wo-Chien",
    "chien-pao": "Chien-Pao",
    "ting-lu": "Ting-Lu",
    "chi-yu": "Chi-Yu",
}


def display_name(api_name: str) -> str:
    return EXCEPTIONS.get(api_name) or api_name.replace("-", " ").title()


def searchable(text: str) -> str:
    """Letters and digits only, so "mr mime" matches "Mr. Mime"."""
    text = text.replace("♀", "f").replace("♂", "m")
    decomposed = unicodedata.normalize("NFKD", text)
    return "".join(c for c in decomposed if c.isalnum()).casefold()
