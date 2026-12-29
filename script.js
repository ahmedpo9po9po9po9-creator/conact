const STORAGE_KEY = "contactHubContacts";

let contacts = loadContacts();
let selectedPhoto = "";
let photoIsLoading = false;

const contactForm = document.getElementById("contactForm");
const contactModal = document.getElementById("contactModal");
const modalBody = contactModal.querySelector(".modal-body");
const addContactButton = document.getElementById("addContactButton");
const saveContactButtonText = document.getElementById("saveContactButtonText");
const contactIdInput = document.getElementById("contactId");
const contactModalTitle = document.getElementById("contactModalTitle");

const nameInput = document.getElementById("nameInput");
const phoneInput = document.getElementById("phoneInput");
const emailInput = document.getElementById("emailInput");
const addressInput = document.getElementById("addressInput");
const groupInput = document.getElementById("groupInput");
const notesInput = document.getElementById("notesInput");
const favoriteInput = document.getElementById("favoriteInput");
const emergencyInput = document.getElementById("emergencyInput");

const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const emailError = document.getElementById("emailError");

const photoInput = document.getElementById("photoInput");
const photoPreviewImage = document.getElementById("photoPreviewImage");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const changePhotoButton = document.getElementById("changePhotoButton");

const contactsList = document.getElementById("contactsList");
const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");
const searchInput = document.getElementById("searchInput");

const totalCount = document.getElementById("totalCount");
const favoriteCount = document.getElementById("favoriteCount");
const emergencyCount = document.getElementById("emergencyCount");
const contactsDescription = document.getElementById("contactsDescription");

const emptyMessage = document.getElementById("emptyMessage");
const emptyMessageTitle = document.getElementById("emptyMessageTitle");
const emptyMessageDetail = document.getElementById("emptyMessageDetail");
const favoritesEmptyMessage = document.getElementById("favoritesEmptyMessage");
const emergencyEmptyMessage = document.getElementById("emergencyEmptyMessage");

function isContactRecord(contact) {
  return (
    typeof contact === "object" &&
    contact !== null &&
    !Array.isArray(contact) &&
    (typeof contact.id === "number" || typeof contact.id === "string") &&
    typeof contact.name === "string" &&
    typeof contact.phone === "string" &&
    typeof contact.email === "string" &&
    typeof contact.isFavorite === "boolean" &&
    (contact.address === undefined || typeof contact.address === "string") &&
    (contact.photo === undefined || typeof contact.photo === "string") &&
    (contact.group === undefined || typeof contact.group === "string") &&
    (contact.notes === undefined || typeof contact.notes === "string") &&
    (contact.isEmergency === undefined || typeof contact.isEmergency === "boolean")
  );
}

function loadContacts() {
  try {
    const savedContacts = localStorage.getItem(STORAGE_KEY);
    if (savedContacts === null) {
      return [];
    }

    const parsedContacts = JSON.parse(savedContacts);
    if (!Array.isArray(parsedContacts) || !parsedContacts.every(isContactRecord)) {
      throw new Error("The saved contact list has an invalid format.");
    }

    return parsedContacts;
  } catch (error) {
    console.error("Could not load contacts.", error);
    Swal.fire({
      icon: "error",
      title: "Saved contacts could not be loaded",
      text: "ContactHub could not read the saved contacts, so it will start with an empty list.",
    });
    return [];
  }
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    return true;
  } catch (error) {
    console.error("Could not save contacts.", error);
    Swal.fire({
      icon: "error",
      title: "Changes not saved",
      text: "This browser could not save your change. Check your browser storage settings.",
    });
    return false;
  }
}

function isValidName(name) {
  const characters = Array.from(name);
  if (characters.length < 3 || characters.length > 50) {
    return false;
  }

  let hasLetter = false;

  for (const character of characters) {
    if (character === " ") {
      continue;
    }

    const isLetter = /^\p{L}$/u.test(character);
    const isArabicOrEnglish =
      /^\p{Script_Extensions=Arabic}$/u.test(character) ||
      /^\p{Script_Extensions=Latin}$/u.test(character);

    if (!isLetter || !isArabicOrEnglish) {
      return false;
    }

    hasLetter = true;
  }

  return hasLetter;
}

function showFieldError(input, errorElement, message) {
  input.classList.toggle("is-invalid", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  errorElement.textContent = message;
}

function validateContactForm() {
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  let formIsValid = true;

  if (!isValidName(name)) {
    showFieldError(
      nameInput,
      nameError,
      "Use 3 to 50 Arabic or English letters and spaces.",
    );
    formIsValid = false;
  } else {
    showFieldError(nameInput, nameError, "");
  }

  if (!/^(\+20|0)1[0125]\d{8}$/.test(phone)) {
    showFieldError(
      phoneInput,
      phoneError,
      "Enter a valid Egyptian mobile number, such as 01012345678.",
    );
    formIsValid = false;
  } else {
    showFieldError(phoneInput, phoneError, "");
  }

  const emailIsValid = email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailIsValid) {
    showFieldError(emailInput, emailError, "Enter a valid email address.");
    formIsValid = false;
  } else {
    showFieldError(emailInput, emailError, "");
  }

  return formIsValid;
}

function clearValidationErrors() {
  showFieldError(nameInput, nameError, "");
  showFieldError(phoneInput, phoneError, "");
  showFieldError(emailInput, emailError, "");
}

function updateFieldError(input, errorElement, isValid, message) {
  if (!input.classList.contains("is-invalid")) {
    return;
  }

  showFieldError(input, errorElement, isValid ? "" : message);
}

function setPhotoPreview(photo) {
  selectedPhoto = photo;
  photoPreviewImage.classList.toggle("d-none", !photo);
  photoPlaceholder.classList.toggle("d-none", Boolean(photo));

  if (photo) {
    photoPreviewImage.src = photo;
  } else {
    photoPreviewImage.removeAttribute("src");
  }
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function createCardButton(text, className, clickAction) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", clickAction);
  return button;
}

function createContactCard(contact, compact = false) {
  const cardColumn = document.createElement("div");
  cardColumn.className = compact ? "side-item" : "contact";

  const card = document.createElement("article");
  card.className = compact
    ? "card person-card small-card"
    : "card person-card";

  const cardBody = document.createElement("div");
  cardBody.className = "card-body";

  const heading = document.createElement("div");
  heading.className = "card-head";

  if (contact.photo) {
    const photo = document.createElement("img");
    photo.className = "avatar";
    photo.src = contact.photo;
    photo.alt = "";
    heading.appendChild(photo);
  }

  const name = createTextElement("h3", "card-name", contact.name);
  const favoriteButton = document.createElement("button");
  favoriteButton.className = "star-button";
  favoriteButton.type = "button";
  favoriteButton.textContent = contact.isFavorite ? "★" : "☆";
  favoriteButton.title = contact.isFavorite
    ? "Remove from favorites"
    : "Add to favorites";
  favoriteButton.setAttribute("aria-label", favoriteButton.title);
  favoriteButton.addEventListener("click", () => toggleFavorite(contact.id));
  heading.append(name, favoriteButton);

  const phone = createTextElement("p", "detail", contact.phone);
  const email = createTextElement(
    "p",
    "detail card-email",
    contact.email,
  );
  cardBody.append(heading, phone, email);

  if (contact.address) {
    const address = createTextElement(
      "p",
      "detail card-address",
      contact.address,
    );
    cardBody.appendChild(address);
  }

  if (contact.group) {
    const group = createTextElement(
      "p",
      "detail card-group",
      contact.group,
    );
    cardBody.appendChild(group);
  }

  const actions = document.createElement("div");
  actions.className = "card-buttons";

  const callButton = document.createElement("a");
  callButton.className = "card-btn call-btn";
  callButton.href = `tel:${contact.phone}`;
  callButton.textContent = "Call";

  const emailButton = document.createElement("a");
  emailButton.className = "card-btn";
  emailButton.href = `mailto:${contact.email}`;
  emailButton.textContent = "Email";
  actions.append(callButton, emailButton);

  if (!compact) {
    const editButton = createCardButton(
      "Edit",
      "card-btn",
      () => editContact(contact.id),
    );
    const deleteButton = createCardButton(
      "Delete",
      "card-btn delete-btn",
      () => deleteContact(contact.id),
    );
    actions.append(editButton, deleteButton);
  }

  cardBody.appendChild(actions);
  card.appendChild(cardBody);
  cardColumn.appendChild(card);
  return cardColumn;
}

function contactMatchesSearch(contact, searchTerm) {
  const name = contact.name.toLocaleLowerCase();
  const phone = contact.phone.toLocaleLowerCase();
  const email = contact.email.toLocaleLowerCase();

  return (
    name.includes(searchTerm) ||
    phone.includes(searchTerm) ||
    email.includes(searchTerm)
  );
}

function showContactCards(list, contactsToShow, compact = false) {
  list.innerHTML = "";

  for (const contact of contactsToShow) {
    list.appendChild(createContactCard(contact, compact));
  }
}

function displayContacts() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();

  const visibleContacts = contacts.filter((contact) =>
    contactMatchesSearch(contact, searchTerm),
  );
  const favorites = contacts.filter((contact) => contact.isFavorite);
  const visibleFavorites = favorites.filter((contact) =>
    contactMatchesSearch(contact, searchTerm),
  );
  const emergencyContacts = contacts.filter((contact) => contact.isEmergency);
  const visibleEmergency = emergencyContacts.filter((contact) =>
    contactMatchesSearch(contact, searchTerm),
  );

  showContactCards(contactsList, visibleContacts);
  showContactCards(favoritesList, visibleFavorites, true);
  showContactCards(emergencyList, visibleEmergency, true);

  totalCount.textContent = String(contacts.length);
  favoriteCount.textContent = String(favorites.length);
  emergencyCount.textContent = String(emergencyContacts.length);
  contactsDescription.textContent =
    `Manage and organize your ${contacts.length} contacts`;

  emptyMessageTitle.textContent = searchTerm
    ? "No matching contacts"
    : "No contacts found";
  emptyMessageDetail.textContent = searchTerm
    ? "Try a different search term."
    : "Click “Add Contact” to get started";
  emptyMessage.classList.toggle("d-none", visibleContacts.length > 0);

  favoritesEmptyMessage.textContent = searchTerm
    ? "No matching favorites"
    : "No favorites yet";
  favoritesEmptyMessage.classList.toggle("d-none", visibleFavorites.length > 0);

  emergencyEmptyMessage.textContent = searchTerm
    ? "No matching emergency contacts"
    : "No emergency contacts";
  emergencyEmptyMessage.classList.toggle("d-none", visibleEmergency.length > 0);
}

function toggleFavorite(id) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) {
    return;
  }

  contact.isFavorite = !contact.isFavorite;
  displayContacts();
  saveContacts();
}

function editContact(id) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) {
    return;
  }

  contactIdInput.value = String(contact.id);
  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address || "";
  groupInput.value = contact.group || "";
  notesInput.value = contact.notes || "";
  favoriteInput.checked = contact.isFavorite;
  emergencyInput.checked = Boolean(contact.isEmergency);
  photoInput.value = "";
  setPhotoPreview(contact.photo || "");

  contactModalTitle.textContent = "Edit Contact";
  saveContactButtonText.textContent = "Update Contact";
  clearValidationErrors();
  bootstrap.Modal.getOrCreateInstance(contactModal).show();
}

function deleteContact(id) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) {
    return;
  }

  Swal.fire({
    icon: "warning",
    title: "Delete contact?",
    text: `Are you sure you want to delete ${contact.name}?`,
    showCancelButton: true,
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc3545",
  }).then((result) => {
    if (!result.isConfirmed) {
      return;
    }

    const contactIndex = contacts.findIndex((item) => item.id === id);
    if (contactIndex === -1) {
      return;
    }

    contacts.splice(contactIndex, 1);
    displayContacts();

    if (saveContacts()) {
      Swal.fire({
        icon: "success",
        title: "Contact deleted",
        text: `${contact.name} was removed from your contacts.`,
      });
    }
  });
}

function resetContactForm() {
  contactForm.reset();
  contactIdInput.value = "";
  photoInput.value = "";
  setPhotoPreview("");
  clearValidationErrors();
  contactModalTitle.textContent = "Add New Contact";
  saveContactButtonText.textContent = "Save Contact";
}

function readContactPhoto() {
  const file = photoInput.files[0];
  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    photoInput.value = "";
    Swal.fire({
      icon: "error",
      title: "Choose an image",
      text: "The contact photo must be an image file.",
    });
    return;
  }

  if (file.size > 1024 * 1024) {
    photoInput.value = "";
    Swal.fire({
      icon: "error",
      title: "Photo is too large",
      text: "Choose an image smaller than 1 MB.",
    });
    return;
  }

  photoIsLoading = true;
  const reader = new FileReader();

  reader.onload = function () {
    photoIsLoading = false;

    if (typeof reader.result !== "string") {
      console.error("The selected contact photo could not be read.");
      Swal.fire({
        icon: "error",
        title: "Photo could not be loaded",
        text: "Please choose the image again.",
      });
      return;
    }

    setPhotoPreview(reader.result);
  };

  reader.onerror = function () {
    photoIsLoading = false;
    console.error("Could not read the selected contact photo.", reader.error);
    Swal.fire({
      icon: "error",
      title: "Photo could not be loaded",
      text: "Please choose the image again.",
    });
  };

  reader.readAsDataURL(file);
}

function saveContact(event) {
  event.preventDefault();

  if (photoIsLoading) {
    Swal.fire({
      icon: "info",
      title: "Photo is loading",
      text: "Wait for the photo preview before saving the contact.",
    });
    return;
  }

  if (!validateContactForm()) {
    return;
  }

  const contactId = contactIdInput.value;
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const address = addressInput.value.trim();
  const group = groupInput.value;
  const notes = notesInput.value.trim();
  const isFavorite = favoriteInput.checked;
  const isEmergency = emergencyInput.checked;
  let successTitle;

  if (contactId) {
    const contact = contacts.find((item) => String(item.id) === contactId);
    if (!contact) {
      Swal.fire({
        icon: "error",
        title: "Contact not found",
        text: "This contact could not be updated. Please open it again.",
      });
      return;
    }

    contact.name = name;
    contact.phone = phone;
    contact.email = email;
    contact.address = address;
    contact.photo = selectedPhoto;
    contact.group = group;
    contact.notes = notes;
    contact.isFavorite = isFavorite;
    contact.isEmergency = isEmergency;
    successTitle = "Contact updated";
  } else {
    contacts.push({
      id: Date.now(),
      name: name,
      phone: phone,
      email: email,
      isFavorite: isFavorite,
      address: address,
      photo: selectedPhoto,
      group: group,
      notes: notes,
      isEmergency: isEmergency,
    });
    successTitle = "Contact added";
  }

  displayContacts();
  const wasSaved = saveContacts();

  resetContactForm();
  bootstrap.Modal.getOrCreateInstance(contactModal).hide();

  if (!wasSaved) {
    return;
  }

  const action = contactId ? "updated in" : "added to";
  Swal.fire({
    icon: "success",
    title: successTitle,
    text: `${name} was ${action} your contacts.`,
  });
}

addContactButton.addEventListener("click", resetContactForm);
changePhotoButton.addEventListener("click", () => photoInput.click());
photoInput.addEventListener("change", readContactPhoto);
searchInput.addEventListener("input", displayContacts);
contactForm.addEventListener("submit", saveContact);
contactModal.addEventListener("hidden.bs.modal", clearValidationErrors);
contactModal.addEventListener("show.bs.modal", () => {
  modalBody.scrollTop = 0;
});

nameInput.addEventListener("input", () => {
  updateFieldError(
    nameInput,
    nameError,
    isValidName(nameInput.value.trim()),
    "Use 3 to 50 Arabic or English letters and spaces.",
  );
});

phoneInput.addEventListener("input", () => {
  updateFieldError(
    phoneInput,
    phoneError,
    /^(\+20|0)1[0125]\d{8}$/.test(phoneInput.value.trim()),
    "Enter a valid Egyptian mobile number, such as 01012345678.",
  );
});

emailInput.addEventListener("input", () => {
  const email = emailInput.value.trim();
  const emailIsValid = email === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  updateFieldError(
    emailInput,
    emailError,
    emailIsValid,
    "Enter a valid email address.",
  );
});

displayContacts();
