"use strict";

const HUMAN_API_API_BASE =

"http://localhost:8000";

const API_URL = HUMAN_API_API_BASE;

const PHONE_COUNTRIES = [
    ["🇮🇳", "India", "+91"], ["🇺🇸", "United States", "+1"], ["🇨🇦", "Canada", "+1"],
    ["🇬🇧", "United Kingdom", "+44"], ["🇦🇺", "Australia", "+61"], ["🇳🇿", "New Zealand", "+64"],
    ["🇦🇪", "United Arab Emirates", "+971"], ["🇸🇦", "Saudi Arabia", "+966"], ["🇶🇦", "Qatar", "+974"],
    ["🇰🇼", "Kuwait", "+965"], ["🇴🇲", "Oman", "+968"], ["🇧🇭", "Bahrain", "+973"],
    ["🇧🇩", "Bangladesh", "+880"], ["🇵🇰", "Pakistan", "+92"], ["🇱🇰", "Sri Lanka", "+94"],
    ["🇳🇵", "Nepal", "+977"], ["🇲🇾", "Malaysia", "+60"], ["🇸🇬", "Singapore", "+65"],
    ["🇮🇩", "Indonesia", "+62"], ["🇵🇭", "Philippines", "+63"], ["🇹🇭", "Thailand", "+66"],
    ["🇯🇵", "Japan", "+81"], ["🇰🇷", "South Korea", "+82"], ["🇨🇳", "China", "+86"],
    ["🇩🇪", "Germany", "+49"], ["🇫🇷", "France", "+33"], ["🇮🇹", "Italy", "+39"],
    ["🇪🇸", "Spain", "+34"], ["🇳🇱", "Netherlands", "+31"], ["🇨🇭", "Switzerland", "+41"],
    ["🇸🇪", "Sweden", "+46"], ["🇳🇴", "Norway", "+47"], ["🇩🇰", "Denmark", "+45"],
    ["🇮🇪", "Ireland", "+353"], ["🇷🇺", "Russia", "+7"], ["🇹🇷", "Turkey", "+90"],
    ["🇮🇱", "Israel", "+972"], ["🇧🇷", "Brazil", "+55"], ["🇲🇽", "Mexico", "+52"],
    ["🇿🇦", "South Africa", "+27"], ["🇪🇬", "Egypt", "+20"], ["🇳🇬", "Nigeria", "+234"],
    ["🇰🇪", "Kenya", "+254"]
];

function populateCountryCodeSelectors() {
    ["countryCode", "loginCountryCode"].forEach(function (id) {
        const select = document.getElementById(id);
        if (!select) return;
        const selected = select.value || "+91";
        select.innerHTML = "";
        PHONE_COUNTRIES.forEach(function (country) {
            const option = document.createElement("option");
            option.value = country[2];
            option.textContent = country[0] + " " + country[2] + " — " + country[1];
            select.appendChild(option);
        });
        select.value = PHONE_COUNTRIES.some(function (country) { return country[2] === selected; }) ? selected : "+91";
    });
}

function toE164Phone(countryCode, nationalNumber) {
    const callingCode = String(countryCode || "").replace(/\D/g, "");
    const national = String(nationalNumber || "").replace(/\D/g, "");
    const digits = callingCode + national;
    if (!callingCode || national.length < 4 || digits.length < 7 || digits.length > 15) return "";
    return "+" + digits;
}

populateCountryCodeSelectors();

const OTP_TIME =

5 * 60;

let emailVerificationTimer = null;

let emailVerificationSeconds = 0;

let mobileVerificationTimer = null;

let mobileVerificationSeconds = 0;

function hideAllScreens() {

const screens = [

"createAccount",

"login",

"dashboard",

"createTask",

"taskMarketplace",
"loginSection",
"loginOtpSection",
"accountReadySection",
"emailVerificationSection",
"mobileVerificationSection"

];

screens.forEach(

function (id) {

const element =

document.getElementById(id);

if (element) {

element.classList.add("hidden");

}

}

);

}

function showScreen(id) {

hideAllScreens();

const element =

document.getElementById(id);

if (!element) {

console.error(

"Screen not found:",

id

);

return false;

}

element.classList.remove("hidden");

window.scrollTo(

0,

0

);

return true;

}

function showCreateAccount() {

showScreen("createAccount");

}

function showLogin() {

showScreen("login");

}

function hideForms() {

hideAllScreens();

}

function toggleCAPassword() {

const password =

document.getElementById("password");

if (!password) {

return;

}

if (password.type === "password") {

password.type = "text";

} else {

password.type = "password";

}

}

function getAccountData() {

try {

const data =

sessionStorage.getItem(

"humanApiAccount"

);

if (!data) {

return null;

}

return JSON.parse(data);

} catch (error) {

console.error(

"Account data error:",

error

);

return null;

}

}

function getHumanAPIUserId() {

return sessionStorage.getItem(

"humanApiUserId"

);

}

const caName =

document.getElementById("name");

const caEmail =

document.getElementById("email");

const caPhone =

document.getElementById("phone");

const caPassword =

document.getElementById("password");

const caTerms =

document.getElementById("terms");

const caCreateButton =

document.getElementById(

"createAccountButton"

);

function validateCreateAccount() {

if (

!caName ||

!caEmail ||

!caPhone ||

!caPassword ||

!caTerms

) {

return false;

}

const nameValid =

caName.value

.trim()

.length >= 5;

const emailValid =

/^[^\s@]+@[^\s@]+\.[^\s@]+$/

.test(

caEmail.value

.trim()

);

const phoneValid = Boolean(toE164Phone(
	document.getElementById("countryCode")?.value,
	caPhone.value
));

const password =

caPassword.value;

const lengthValid =

password.length >= 8;

const upperValid =

/[A-Z]/

.test(password);

const lowerValid =

/[a-z]/

.test(password);

const numberValid =

/[0-9]/

.test(password);

const specialValid =

/[!@#$%^&*]/

.test(password);

const termsValid =

caTerms.checked;

updateCARule(

"ruleLength",

lengthValid

);

updateCARule(

"ruleUpper",

upperValid

);

updateCARule(

"ruleLower",

lowerValid

);

updateCARule(

"ruleNumber",

numberValid

);

updateCARule(

"ruleSpecial",

specialValid

);

updateCACheck(

"nameCheck",

nameValid

);

updateCACheck(

"emailCheck",

emailValid

);

updateCACheck(

"phoneCheck",

phoneValid

);

updateCACheck(

"passwordCheck",

(

lengthValid &&

upperValid &&

lowerValid &&

numberValid &&

specialValid

)

);

return (

nameValid &&

emailValid &&

phoneValid &&

lengthValid &&

upperValid &&

lowerValid &&

numberValid &&

specialValid &&

termsValid

);

}

/* =====================================================

PASSWORD RULE COLOR

===================================================== */

function updateCARule(

id,

valid

) {

const element =

document.getElementById(id);

if (!element) {

return;

}

element.classList.remove(

"valid",

"invalid"

);

if (valid) {

element.classList.add(

"valid"

);

element.style.color =

"#129b5b";

} else {

element.classList.add(

"invalid"

);

element.style.color =

"#9aaac0";

}

}

function updateCACheck(

id,

valid

) {

const element =

document.getElementById(id);

if (!element) {

return;

}

element.classList.toggle(

"show",

valid

);

}

function updateCreateAccountButton() {

const button =

document.getElementById(

"createAccountButton"

);

if (!button) {

return;

}

const valid =

validateCreateAccount();

button.disabled =

!valid;

if (valid) {

button.style.opacity =

"1";

button.style.cursor =

"pointer";

button.style.pointerEvents =

"auto";

} else {

button.style.opacity =

"0.55";

button.style.cursor =

"not-allowed";

button.style.pointerEvents =

"none";

}

}

function setupCreateAccountValidation() {

const name =

document.getElementById("name");

const email =

document.getElementById("email");

const phone =

document.getElementById("phone");

const password =

document.getElementById("password");

const terms =

document.getElementById("terms");

if (!name) {

return;

}

name.addEventListener(

"input",

function () {

updateCreateAccountButton();

}

);

email.addEventListener(

"input",

function () {

updateCreateAccountButton();

}

);

phone.addEventListener(

"input",

function () {

this.value =

this.value

.replace(

/\D/g,

""

)

.slice(

0,

14

);

updateCreateAccountButton();

}

);

const countryCodeSelect = document.getElementById("countryCode");
if (countryCodeSelect) {
    countryCodeSelect.addEventListener("change", updateCreateAccountButton);
}

password.addEventListener(

"input",

function () {

updateCreateAccountButton();

}

);

terms.addEventListener(

"change",

function () {

updateCreateAccountButton();

}

);

updateCreateAccountButton();

}

async function createAccountSubmit(event) {

if (event) {

event.preventDefault();

}

if (!validateCreateAccount()) {

updateCreateAccountButton();

return false;

}

const createAccount =

document.getElementById(

"createAccount"

);

const emailVerification =

document.getElementById(

"emailVerificationSection"

);

if (!emailVerification) {

console.error(

"Email verification section not found."

);

return false;

}

const name =

caName.value

.trim();

const email =

caEmail.value

.trim();

const nationalPhone = caPhone.value.trim();
const countryCode = document.getElementById("countryCode");
const phone = toE164Phone(countryCode ? countryCode.value : "+91", nationalPhone);
if (!phone) {
    alert("Enter a valid phone number for the selected country.");
    return false;
}

try {

const url =

HUMAN_API_API_BASE +

"/users/register" +

"?name=" +

encodeURIComponent(name) +

"&email=" +

encodeURIComponent(email) +

"&phone=" +

encodeURIComponent(phone);

const response =

await fetch(

url,

{

method: "POST"

}

);

let data = null;

try {

data =

await response.json();

} catch (jsonError) {

console.error(

"Invalid backend response:",

jsonError

);

}

if (!response.ok) {

console.error(

"Registration failed:",

data

);

alert(

data &&

data.detail

? data.detail

: "Account registration failed."

);

return false;

}

if (

!data ||

!data.user_id

) {

console.error(

"Backend did not return user_id:",

data

);

alert(

"Account was created but the user ID was not returned by the server."

);

return false;

}

sessionStorage.setItem(

"humanApiUserId",

String(data.user_id)

);

const accountCountryCode = document.getElementById("countryCode");

const accountData = {

id: data.user_id,

name: name,

email: email,

phone: phone,

countryCode:

accountCountryCode

? accountCountryCode.value

: "+91"

};

sessionStorage.setItem(

"humanApiAccount",

JSON.stringify(accountData)

);

if (createAccount) {

createAccount.classList.add(

"hidden"

);

}

emailVerification.classList.remove(

"hidden"

);

emailVerification.style.display =

"flex";

const verificationEmail =

document.getElementById(

"verificationEmail"

);

if (verificationEmail) {

verificationEmail.textContent =

email;

}

clearEmailOTPInputs();

const sent =

await sendEmailOTP();

if (!sent) {

alert(

"Account created, but the email OTP could not be sent."

);

return false;

}

startEmailVerificationTimer();

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

setTimeout(

function () {

if (inputs[0]) {

inputs[0].focus();

}

},

150

);

window.scrollTo(

0,

0

);

return false;

} catch (error) {

console.error(

"Create account error:",

error

);

alert(

"Cannot connect to Human API backend. Make sure FastAPI is running on port 8000."

);

return false;

}

}

async function sendEmailOTP() {

const userId =

getHumanAPIUserId();

if (!userId) {

console.error(

"Human API user ID not found."

);

return false;

}

try {

const response =

await fetch(

HUMAN_API_API_BASE +

"/email-otp/send/" +

encodeURIComponent(userId),

{

method: "POST"

}

);

let data = null;

try {

data =

await response.json();

} catch (jsonError) {

console.error(

"Email OTP response error:",

jsonError

);

}

if (!response.ok) {

console.error(

"Email OTP send failed:",

data

);

return false;

}

if (

data &&

data.otp

) {

console.log(

"================================="

);

console.log(

"Human API EMAIL OTP:",

data.otp

);

console.log(

"================================="

);

}

return true;

} catch (error) {

console.error(

"Email OTP connection error:",

error

);

return false;

}

}

function startEmailVerificationTimer() {

clearInterval(

emailVerificationTimer

);

emailVerificationSeconds =

OTP_TIME;

updateEmailVerificationTimer();

emailVerificationTimer =

setInterval(

function () {

emailVerificationSeconds--;

updateEmailVerificationTimer();

if (

emailVerificationSeconds <= 0

) {

clearInterval(

emailVerificationTimer

);

}

},

1000

);

}

function updateEmailVerificationTimer() {

const timer =

document.getElementById(

"emailTimer"

);

const resendButton =

document.getElementById(

"resendEmailButton"

);

if (!timer) {

return;

}

if (

emailVerificationSeconds <= 0

) {

timer.textContent =

"00:00";

if (resendButton) {

resendButton.disabled =

false;

}

return;

}

timer.textContent =

formatTime(

emailVerificationSeconds

);

if (resendButton) {

resendButton.disabled =

true;

}

}

function setupEmailOTPInputs() {

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

inputs.forEach(

function (

input,

index

) {

input.addEventListener(

"input",

function () {

this.value =

this.value

.replace(

/\D/g,

""

)

.slice(

0,

1

);

this.classList.remove(

"invalid"

);

if (

this.value &&

inputs[index + 1]

) {

inputs[

index + 1

].focus();

}

updateEmailOTPValue();

}

);

input.addEventListener(

"keydown",

function (event) {

if (

event.key ===

"Backspace" &&

!this.value &&

inputs[index - 1]

) {

inputs[

index - 1

].focus();

}

}

);

input.addEventListener(

"paste",

function (event) {

event.preventDefault();

const pasted =

(

event.clipboardData ||

window.clipboardData

)

.getData("text")

.replace(

/\D/g,

""

)

.slice(

0,

6

);

pasted

.split("")

.forEach(

function (

digit,

i

) {

if (inputs[i]) {

inputs[i].value =

digit;

}

}

);

updateEmailOTPValue();

const focusIndex =

Math.min(

pasted.length,

inputs.length

) - 1;

if (

focusIndex >= 0 &&

inputs[focusIndex]

) {

inputs[

focusIndex

].focus();

}

}

);

}

);

}

function updateEmailOTPValue() {

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

let otp = "";

inputs.forEach(

function (input) {

otp += input.value;

}

);

const hiddenOTP =

document.getElementById(

"emailOTP"

);

const verifyButton =

document.getElementById(

"verifyEmailButton"

);

if (hiddenOTP) {

hiddenOTP.value =

otp;

}

if (verifyButton) {

verifyButton.disabled =

otp.length !== 6;

}

return otp;

}

function clearEmailOTPInputs() {

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

inputs.forEach(

function (input) {

input.value = "";

input.classList.remove(

"valid",

"invalid"

);

}

);

const hiddenOTP =

document.getElementById(

"emailOTP"

);

if (hiddenOTP) {

hiddenOTP.value =

"";

}

const error =

document.getElementById(

"emailOTPError"

);

if (error) {

error.textContent =

"";

}

const verifyButton =

document.getElementById(

"verifyEmailButton"

);

if (verifyButton) {

verifyButton.disabled =

true;

}

}

async function verifyEmailOTP() {

const enteredOTP =

updateEmailOTPValue();

const error =

document.getElementById(

"emailOTPError"

);

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

if (

enteredOTP.length !== 6

) {

if (error) {

error.textContent =

"Please enter the complete 6-digit OTP.";

}

return false;

}

if (

emailVerificationSeconds <= 0

) {

if (error) {

error.textContent =

"This OTP has expired. Please request a new OTP.";

}

inputs.forEach(

function (input) {

input.classList.add(

"invalid"

);

}

);

return false;

}

const userId =

getHumanAPIUserId();

if (!userId) {

if (error) {

error.textContent =

"User session not found. Please create your account again.";

}

return false;

}

try {

const response =

await fetch(

HUMAN_API_API_BASE +

"/email-otp/verify/" +

encodeURIComponent(userId) +

"?otp=" +

encodeURIComponent(enteredOTP),

{

method: "POST"

}

);

let data = null;

try {

data =

await response.json();

} catch (jsonError) {

console.error(

"Email OTP verification response error:",

jsonError

);

}

if (!response.ok) {

if (error) {

error.textContent =

data &&

data.detail

? data.detail

: "Incorrect OTP. Please try again.";

}

inputs.forEach(

function (input) {

input.classList.remove(

"valid"

);

input.classList.add(

"invalid"

);

}

);

return false;

}

if (error) {

error.textContent =

"";

}

inputs.forEach(

function (input) {

input.classList.remove(

"invalid"

);

input.classList.add(

"valid"

);

}

);

clearInterval(

emailVerificationTimer

);

const emailVerification =

document.getElementById(

"emailVerificationSection"

);

if (emailVerification) {

emailVerification.classList.add(

"hidden"

);

}

const mobileVerification =

document.getElementById(

"mobileVerificationSection"

);

if (!mobileVerification) {

console.error(

"Mobile verification section not found."

);

return false;

}

mobileVerification.classList.remove(

"hidden"

);

const sent =

await sendMobileOTP();

if (!sent) {

alert(

"Email verified, but the mobile OTP could not be sent."

);

return false;

}

window.scrollTo(

0,

0

);

return false;

} catch (errorObject) {

console.error(

"Email OTP verification error:",

errorObject

);

if (error) {

error.textContent =

"Cannot connect to the Human API backend.";

}

return false;

}

}

async function resendEmailOTP() {

if (

emailVerificationSeconds > 0

) {

return false;

}

clearEmailOTPInputs();

const sent =

await sendEmailOTP();

if (sent) {

startEmailVerificationTimer();

}

const inputs =

document.querySelectorAll(

".email-otp-digit"

);

if (inputs[0]) {

inputs[0].focus();

}

return false;

}

function startMobileVerificationTimer() {

clearInterval(

mobileVerificationTimer

);

mobileVerificationSeconds =

OTP_TIME;

updateMobileVerificationTimer();

mobileVerificationTimer =

setInterval(

function () {

mobileVerificationSeconds--;

updateMobileVerificationTimer();

if (

mobileVerificationSeconds <= 0

) {

clearInterval(

mobileVerificationTimer

);

}

},

1000

);

}

function updateMobileVerificationTimer() {

const timer =

document.getElementById(

"mobileTimer"

);

const resendButton =

document.getElementById(

"resendMobileButton"

);

if (!timer) {

return;

}

if (

mobileVerificationSeconds <= 0

) {

timer.textContent =

"00:00";

if (resendButton) {

resendButton.disabled =

false;

}

return;

}

timer.textContent =

formatTime(

mobileVerificationSeconds

);

if (resendButton) {

resendButton.disabled =

true;

}

}

function clearMobileOTP() {

const input =

document.getElementById(

"mobileOTP"

);

if (input) {

input.value =

"";

input.classList.remove(

"valid",

"invalid"

);

}

const error =

document.getElementById(

"mobileOTPError"

);

if (error) {

error.textContent =

"";

}

const verifyButton =

document.getElementById(

"verifyMobileButton"

);

if (verifyButton) {

verifyButton.disabled =

true;

}

}

function setupMobileOTPInput() {

const input =

document.getElementById(

"mobileOTP"

);

if (!input) {

return;

}

input.addEventListener(

"input",

function () {

this.value =

this.value

.replace(

/\D/g,

""

)

.slice(

0,

6

);

this.classList.remove(

"invalid"

);

const verifyButton =

document.getElementById(

"verifyMobileButton"

);

if (verifyButton) {

verifyButton.disabled =

this.value.length !== 6;

}

}

);

}

function formatTime(

seconds

) {

const minutes =

Math.floor(

seconds / 60

);

const remainingSeconds =

seconds % 60;

return (

String(

minutes

).padStart(

2,

"0"

)

+

":"

+

String(

remainingSeconds

).padStart(

2,

"0"

)

);

}

async function loginUser(event) {

    if (event) {

        event.preventDefault();

    }

    const phoneInput =

        document.getElementById("loginPhone");

    if (!phoneInput) {

        return false;

    }

    const countrySelect = document.getElementById("loginCountryCode");
    const countryCode = countrySelect ? countrySelect.value : "+91";
    const nationalPhone = phoneInput.value.trim().replace(/\D/g, "");
    const phone = toE164Phone(countryCode, nationalPhone);

    if (!phone) {
        const message = document.getElementById("loginMessage");
        if (message) message.textContent = "Enter a valid phone number for the selected country.";
        return false;
    }
    const message = document.getElementById("loginMessage");
    if (message) message.textContent = "";

    try {

        const response = await fetch(

            HUMAN_API_API_BASE +

            "/login/send-otp?phone=" +

            encodeURIComponent(phone),

            {

                method: "POST",

                headers: {

                    "Accept": "application/json"

                }

            }

        );

        const data =

            await response.json().catch(

                function () {

                    return {};

                }

            );

        if (!response.ok) {

            alert(

                data.detail ||

                "Unable to send OTP."

            );

            return false;

        }

        currentLoginPhone = phone;
        sessionStorage.setItem(

            "humanApiLoginPhone",

            phone

        );

        sessionStorage.setItem(

            "humanApiLoginMode",

            "true"

        );

        if (data.user_id) {

            sessionStorage.setItem(

                "humanApiLoginUserId",

                String(data.user_id)

            );

        }

        if (data.otp) {

            console.log(

                "Human API Login OTP:",

                data.otp

            );

        }

        if (typeof clearMobileOTPBoxes === "function") {

            clearMobileOTPBoxes();

        }

        const verificationPhone = document.getElementById("verificationPhone");
        if (verificationPhone) verificationPhone.textContent = phone;

        showScreen(

            "mobileVerificationSection"

        );

        if (typeof startMobileOTPVerificationTimer === "function") {

            startMobileOTPVerificationTimer();

        }

        const firstInput =

            document.querySelector(

                "#mobileOTPContainer .mobile-otp-digit"

            );

        if (firstInput) {

            setTimeout(

                function () {

                    firstInput.focus();

                },

                100

            );

        }

        return false;

    } catch (error) {

        console.error(

            "Human API login error:",

            error

        );

        alert(

            "Cannot connect to Human API server."

        );

        return false;

    }
}



function acceptDemoTask() {

alert(

"Demo task accepted successfully."

);

return false;

}

function initializeHumanAPI() {

setupCreateAccountValidation();

setupEmailOTPInputs();

setupMobileOTPInput();

updateCreateAccountButton();

}

if (

document.readyState ===

"loading"

) {

document.addEventListener(

"DOMContentLoaded",

initializeHumanAPI

);

} else {

initializeHumanAPI();

}

let mobileOTPInterval = null;

let mobileOTPSeconds = 300;

async function sendMobileOTP() {

const userId =

sessionStorage.getItem(

"humanApiUserId"

);

if (!userId) {

console.error(

"Mobile OTP error: user ID not found."

);

return false;

}

try {

const response =

await fetch(

`http://localhost:8000/otp/send/${encodeURIComponent(userId)}`,

{

method: "POST",

headers: {

"Accept":

"application/json"

}

}

);

const data =

await response.json().catch(

function () {

return {};

}

);

if (!response.ok) {

console.error(

"Mobile OTP send failed:",

data

);

return false;

}

console.log(

"Human API Mobile OTP:",

data.otp

);

if (data.otp) {

sessionStorage.setItem(

"humanApiMobileOTP",

String(data.otp)

);

}

const emailSection =

document.getElementById(

"emailVerificationSection"

);

const mobileSection =

document.getElementById(

"mobileVerificationSection"

);

if (emailSection) {

emailSection.classList.add(

"hidden"

);

}

if (mobileSection) {

mobileSection.classList.remove(

"hidden"

);

}

let phone =

sessionStorage.getItem(

"humanApiUserPhone"

);

if (!phone) {

try {

const account =

JSON.parse(

sessionStorage.getItem(

"humanApiAccount"

) || "{}"

);

phone =

account.phone ||

"";

} catch (error) {

phone = "";

}

}

const phoneElement =

document.getElementById(

"verificationPhone"

);

if (

phoneElement &&

phone

) {

phoneElement.textContent =

phone.startsWith("+") ? phone : "+91" + phone;

}

clearMobileOTPBoxes();

startMobileOTPVerificationTimer();

const firstInput =

document.querySelector(

"#mobileOTPContainer .mobile-otp-digit"

);

if (firstInput) {

setTimeout(

function () {

firstInput.focus();

},

100

);

}

return true;

} catch (error) {

console.error(

"Send mobile OTP error:",

error

);

const errorElement =

document.getElementById(

"mobileOTPError"

);

if (errorElement) {

errorElement.textContent =

"Unable to send mobile OTP. Please try again.";

}

return false;

}

}

function setupMobileOTPInputs() {

const inputs =

document.querySelectorAll(

".mobile-otp-digit"

);

if (!inputs.length) {

return;

}

inputs.forEach(

function (input) {

if (

input.dataset.mobileOtpReady ===

"true"

) {

return;

}

input.dataset.mobileOtpReady =

"true";

}

);

inputs.forEach(

function (

input,

index

) {

input.addEventListener(

"input",

function () {

this.value =

this.value

.replace(

/\D/g,

""

)

.slice(

0,

1

);

this.classList.remove(

"invalid"

);

if (

this.value &&

index <

inputs.length - 1

) {

inputs[

index + 1

].focus();

}

updateMobileOTPValue();

}

);

input.addEventListener(

"keydown",

function (event) {

if (

event.key ===

"Backspace" &&

!this.value &&

index > 0

) {

inputs[

index - 1

].focus();

}

if (

event.key ===

"ArrowLeft" &&

index > 0

) {

inputs[

index - 1

].focus();

}

if (

event.key ===

"ArrowRight" &&

index <

inputs.length - 1

) {

inputs[

index + 1

].focus();

}

}

);

input.addEventListener(

"paste",

function (event) {

event.preventDefault();

const pasted =

(

event.clipboardData ||

window.clipboardData

)

.getData("text")

.replace(

/\D/g,

""

)

.slice(

0,

6

);

pasted

.split("")

.forEach(

function (

digit,

i

) {

if (inputs[i]) {

inputs[i].value =

digit;

}

}

);

updateMobileOTPValue();

const focusIndex =

Math.min(

pasted.length,

6

) - 1;

if (

focusIndex >= 0 &&

inputs[focusIndex]

) {

inputs[

focusIndex

].focus();

}

}

);

}

);

}

function updateMobileOTPValue() {

const inputs =

document.querySelectorAll(

".mobile-otp-digit"

);

let otp = "";

inputs.forEach(

function (input) {

otp +=

input.value;

}

);

const hiddenOTP =

document.getElementById(

"mobileOTP"

);

const verifyButton =

document.getElementById(

"verifyMobileButton"

);

if (hiddenOTP) {

hiddenOTP.value =

otp;

}

if (verifyButton) {

verifyButton.disabled =

otp.length !== 6;

}

return otp;

}

function clearMobileOTPBoxes() {

const inputs =

document.querySelectorAll(

".mobile-otp-digit"

);

inputs.forEach(

function (input) {

input.value = "";

input.classList.remove(

"valid",

"invalid"

);

}

);

const hiddenOTP =

document.getElementById(

"mobileOTP"

);

if (hiddenOTP) {

hiddenOTP.value = "";

}

const error =

document.getElementById(

"mobileOTPError"

);

if (error) {

error.textContent = "";

}

const verifyButton =

document.getElementById(

"verifyMobileButton"

);

if (verifyButton) {

verifyButton.disabled =

true;

}

}

function startMobileOTPVerificationTimer() {

clearInterval(

mobileOTPInterval

);

mobileOTPSeconds =

300;

updateMobileOTPVerificationTimer();

mobileOTPInterval =

setInterval(

function () {

mobileOTPSeconds--;

updateMobileOTPVerificationTimer();

if (

mobileOTPSeconds <=

0

) {

clearInterval(

mobileOTPInterval

);

mobileOTPInterval =

null;

}

},

1000

);

}

function updateMobileOTPVerificationTimer() {

const timer =

document.getElementById(

"mobileTimer"

);

const resendButton =

document.getElementById(

"resendMobileButton"

);

if (!timer) {

return;

}

const safeSeconds =

Math.max(

0,

mobileOTPSeconds

);

const minutes =

Math.floor(

safeSeconds / 60

);

const seconds =

safeSeconds % 60;

timer.textContent =

String(minutes).padStart(

2,

"0"

) +

":" +

String(seconds).padStart(

2,

"0"

);

if (resendButton) {

resendButton.disabled =

mobileOTPSeconds > 0;

}

}

async function verifyMobileOTP(event) {

    if (event) event.preventDefault();

    const loginMode =

        sessionStorage.getItem("humanApiLoginMode") === "true";

    if (loginMode) {

        return verifyLoginMobileOTP();

    }

    return verifyAccountMobileOTP();
}


async function verifyLoginMobileOTP() {

    const enteredOTP =

        updateMobileOTPValue();

    const inputs =

        document.querySelectorAll(".mobile-otp-digit");

    const errorBox =

        document.getElementById("mobileOTPError");

    const phone =

        sessionStorage.getItem("humanApiLoginPhone");

    if (enteredOTP.length !== 6) {

        if (errorBox) {

            errorBox.textContent =

                "Please enter the complete 6-digit OTP.";

            errorBox.style.color = "#dc2626";

        }

        inputs.forEach(function (input) {

            input.classList.add("invalid");

        });

        return false;

    }

    if (mobileOTPSeconds <= 0) {

        if (errorBox) {

            errorBox.textContent =

                "This OTP has expired. Please request a new OTP.";

            errorBox.style.color = "#dc2626";

        }

        return false;

    }

    if (!phone) {

        if (errorBox) {

            errorBox.textContent =

                "Login session is missing. Please sign in again.";

            errorBox.style.color = "#dc2626";

        }

        return false;

    }

    try {

        const response = await fetch(

            HUMAN_API_API_BASE +

            "/login/verify-otp?phone=" +

            encodeURIComponent(phone) +

            "&otp=" +

            encodeURIComponent(enteredOTP),

            {

                method: "POST",

                headers: {

                    "Accept": "application/json"

                }

            }

        );

        const data =

            await response.json().catch(

                function () {

                    return {};

                }

            );

        if (!response.ok) {

            throw new Error(

                data.detail ||

                "Incorrect login OTP."

            );

        }

        inputs.forEach(function (input) {

            input.classList.remove("invalid");

            input.classList.add("valid");

        });

        if (errorBox) {

            errorBox.textContent =

                "✓ Mobile number verified successfully!";

            errorBox.style.color = "#129b5b";

        }

        sessionStorage.setItem(

            "humanApiUserId",

            String(data.user_id)

        );

        sessionStorage.setItem(

            "humanApiAccount",

            JSON.stringify({

                id: data.user_id,

                name: data.name || "User",

                phone: data.phone || phone

            })

        );

        sessionStorage.removeItem(

            "humanApiLoginMode"

        );

        sessionStorage.removeItem(

            "humanApiLoginPhone"

        );

        sessionStorage.removeItem(

            "humanApiLoginUserId"

        );

        clearInterval(mobileOTPInterval);

        setTimeout(openDashboardAfterAuth, 500);

        return true;

    } catch (requestError) {

        console.error(

            "Human API login verification error:",

            requestError

        );

        if (errorBox) {

            errorBox.textContent =

                "✕ " + requestError.message;

            errorBox.style.color = "#dc2626";

        }

        inputs.forEach(function (input) {

            input.classList.remove("valid");

            input.classList.add("invalid");

        });

        return false;

    }
}


async function verifyAccountMobileOTP() {

const enteredOTP =

updateMobileOTPValue();

const inputs =

document.querySelectorAll(

".mobile-otp-digit"

);

const error =

document.getElementById(

"mobileOTPError"

);

const userId =

sessionStorage.getItem(

"humanApiUserId"

);

if (

enteredOTP.length !== 6

) {

if (error) {

error.textContent =

"Please enter the complete 6-digit OTP.";

}

inputs.forEach(

function (input) {

input.classList.add(

"invalid"

);

}

);

return;

}

if (

mobileOTPSeconds <= 0

) {

if (error) {

error.textContent =

"This OTP has expired. Please request a new OTP.";

}

inputs.forEach(

function (input) {

input.classList.add(

"invalid"

);

}

);

return;

}

if (!userId) {

if (error) {

error.textContent =

"Your account session is missing. Please create the account again.";

}

return;

}

const verifyButton =

document.getElementById(

"verifyMobileButton"

);

if (verifyButton) {

verifyButton.disabled =

true;

}

if (error) {

error.textContent =

"Verifying mobile number...";

error.style.color =

"#667085";

}

try {

const response =

await fetch(

`http://localhost:8000/otp/verify/${encodeURIComponent(userId)}?otp=${encodeURIComponent(enteredOTP)}`,

{

method: "POST",

headers: {

"Accept":

"application/json"

}

}

);

const data =

await response.json().catch(

function () {

return {};

}

);

if (!response.ok) {

throw new Error(

data.detail ||

"Incorrect mobile OTP."

);

}

inputs.forEach(

function (input) {

input.classList.remove(

"invalid"

);

input.classList.add(

"valid"

);

}

);

if (error) {

error.textContent =

"✓ Mobile number verified successfully!";

error.style.color =

"#129b5b";

}

sessionStorage.setItem(

"humanApiMobileVerified",

"true"

);

clearInterval(

mobileOTPInterval

);

setTimeout(openDashboardAfterAuth, 700);

} catch (errorObject) {

console.error(

"Mobile OTP verification error:",

errorObject

);

inputs.forEach(

function (input) {

input.classList.remove(

"valid"

);

input.classList.add(

"invalid"

);

}

);

if (error) {

error.textContent =

errorObject.message ||

"Incorrect mobile OTP. Please try again.";

error.style.color =

"#e34b4b";

}

if (verifyButton) {

verifyButton.disabled =

false;

}

}

}

async function resendMobileOTP() {

if (mobileOTPSeconds > 0) return;

if (sessionStorage.getItem("humanApiLoginMode") === "true") {
    const phone = sessionStorage.getItem("humanApiLoginPhone");
    const errorBox = document.getElementById("mobileOTPError");
    try {
        const response = await fetch(
            HUMAN_API_API_BASE + "/login/send-otp?phone=" + encodeURIComponent(phone),
            { method: "POST", headers: { "Accept": "application/json" } }
        );
        const data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(data.detail || "Unable to resend OTP.");
        if (errorBox) {
            errorBox.textContent = "A new OTP has been generated.";
            errorBox.style.color = "#129b5b";
        }
        startMobileOTPVerificationTimer();
    } catch (error) {
        if (errorBox) {
            errorBox.textContent = error.message;
            errorBox.style.color = "#dc2626";
        }
    }
    return;
}

const error =

document.getElementById(

"mobileOTPError"

);

if (error) {

error.textContent =

"Sending a new OTP...";

error.style.color =

"#667085";

}

await sendMobileOTP();

}

function initializeMobileOTP() {

setupMobileOTPInputs();

}

if (

document.readyState ===

"loading"

) {

document.addEventListener(

"DOMContentLoaded",

function () {

initializeMobileOTP();

}

);

} else {

initializeMobileOTP();

}

/* =========================================================

   HUMAN API — PREMIUM SIGN IN FLOW

   ========================================================= */

let loginOtpSeconds = 300;

let loginOtpInterval = null;

let currentLoginPhone = "";



/* ---------------------------------------------------------

   OPEN LOGIN OTP SCREEN

   --------------------------------------------------------- */

async function showLoginOtp() {

    const input = document.getElementById("loginPhone");

    if (!input) return;

    const phone = input.value.trim();

    if (!/^[6-9][0-9]{9}$/.test(phone)) {

        const message =

            document.getElementById("loginMessage");

        if (message) {

            message.textContent =

                "Please enter a valid 10-digit mobile number.";

            message.style.color = "#dc2626";

        }

        return;

    }

    currentLoginPhone = phone;

    try {

        const response = await fetch(

            `${API_URL}/login/send-otp?phone=${encodeURIComponent(phone)}`,

            {

                method: "POST"

            }

        );

        const data =

            await response.json().catch(() => ({}));

        if (!response.ok) {

            const message =

                document.getElementById("loginMessage");

            if (message) {

                message.textContent =

                    data.detail ||

                    "Unable to send OTP.";

                message.style.color =

                    "#dc2626";

            }

            return;

        }

        console.log(

            "LOGIN DEVELOPMENT OTP:",

            data.otp

        );

        const display =

            document.getElementById(

                "loginPhoneDisplay"

            );

        if (display) {

            display.textContent = phone;

        }

        showScreen("loginOtpSection");

        buildLoginOtp();

        startLoginOtpTimer();

    } catch (error) {

        console.error(

            "Login OTP error:",

            error

        );

        const message =

            document.getElementById("loginMessage");

        if (message) {

            message.textContent =

                "Cannot connect to Human API server.";

            message.style.color =

                "#dc2626";

        }

    }

}



/* ---------------------------------------------------------

   BUILD OTP BOXES

   --------------------------------------------------------- */

function buildLoginOtp() {

    const container =

        document.getElementById("loginOtp");

    if (!container) return;

    container.innerHTML = "";

    for (let i = 0; i < 6; i++) {

        const input =

            document.createElement("input");

        input.type = "text";

        input.className = "otp";

        input.maxLength = 1;

        input.inputMode = "numeric";

        input.autocomplete = "one-time-code";

        input.addEventListener(

            "input",

            function () {

                this.value =

                    this.value.replace(

                        /\D/g,

                        ""

                    );

                if (

                    this.value &&

                    this.nextElementSibling

                ) {

                    this.nextElementSibling.focus();

                }

            }

        );

        input.addEventListener(

            "keydown",

            function (event) {

                if (

                    event.key === "Backspace" &&

                    !this.value &&

                    this.previousElementSibling

                ) {

                    this.previousElementSibling.focus();

                }

            }

        );

        container.appendChild(input);

    }

    const first =

        container.querySelector("input");

    if (first) first.focus();

}



/* ---------------------------------------------------------

   LOGIN OTP TIMER

   --------------------------------------------------------- */

function startLoginOtpTimer() {

    clearInterval(loginOtpInterval);

    loginOtpSeconds = 300;

    updateLoginOtpTimer();

    loginOtpInterval =

        setInterval(function () {

            loginOtpSeconds--;

            updateLoginOtpTimer();

            if (loginOtpSeconds <= 0) {

                clearInterval(

                    loginOtpInterval

                );

                const resend =

                    document.getElementById(

                        "loginResendBtn"

                    );

                if (resend) {

                    resend.disabled = false;

                    resend.style.opacity = "1";

                    resend.style.cursor =

                        "pointer";

                }

            }

        }, 1000);

}



function updateLoginOtpTimer() {

    const timer =

        document.getElementById(

            "loginOtpTimer"

        );

    if (!timer) return;

    const minutes =

        String(

            Math.floor(

                loginOtpSeconds / 60

            )

        ).padStart(2, "0");

    const seconds =

        String(

            loginOtpSeconds % 60

        ).padStart(2, "0");

    timer.textContent =

        `${minutes}:${seconds}`;

}



// =====================================================
// VERIFY LOGIN OTP
// =====================================================

async function verifyLoginOtp() {

    const otpInput = document.getElementById("loginOtp");

    if (!otpInput) {
        console.error("Login OTP input not found");
        return;
    }

    const otp = otpInput.value.trim();

    if (!otp) {
        alert("Please enter the OTP.");
        return;
    }

    if (!currentLoginPhone) {
        alert("Phone number is missing. Please login again.");
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/login/verify-otp?phone=${encodeURIComponent(currentLoginPhone)}&otp=${encodeURIComponent(otp)}`,
            {
                method: "POST"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.detail || "Invalid OTP. Please try again.");
            return;
        }

        // =================================================
        // LOGIN SUCCESS
        // =================================================

        clearInterval(loginOtpInterval);

        alert("Sign in successful!");

        // -------------------------------------------------
        // GET USER INFORMATION FROM BACKEND
        // -------------------------------------------------

        const userId = data.user_id;
        const userName = data.name || "User";
        const phone = data.phone || currentLoginPhone;

        // -------------------------------------------------
        // SAVE LOGGED-IN ACCOUNT
        // -------------------------------------------------

        const account = {
            id: userId,
            name: userName,
            phone: phone
        };

        sessionStorage.setItem(
            "humanApiAccount",
            JSON.stringify(account)
        );

        sessionStorage.setItem(
            "humanApiUserId",
            String(userId)
        );

        sessionStorage.setItem(
            "humanApiMobileVerified",
            "true"
        );

        // -------------------------------------------------
        // CLOSE LOGIN POPUP / FLOW
        // -------------------------------------------------

        closeFlow();

        // -------------------------------------------------
        // OPEN HUMAN API DASHBOARD
        // -------------------------------------------------

        window.location.href = "choose-mode.html";

    } catch (error) {

        console.error("Login OTP verification error:", error);

        alert(
            "Unable to connect to the server. Please try again."
        );
    }
}
/* ---------------------------------------------------------

   RESEND LOGIN OTP

   --------------------------------------------------------- */

async function resendLoginOtp() {

    if (!currentLoginPhone) return;

    const button =

        document.getElementById(

            "loginResendBtn"

        );

    if (button) {

        button.disabled = true;

        button.style.opacity = "0.55";

        button.style.cursor =

            "not-allowed";

    }

    try {

        const response = await fetch(

            `${API_URL}/login/send-otp?phone=${encodeURIComponent(currentLoginPhone)}`,

            {

                method: "POST"

            }

        );

        const data =

            await response.json().catch(() => ({}));

        if (!response.ok) {

            alert(

                data.detail ||

                "Unable to resend OTP."

            );

            return;

        }

        console.log(

            "LOGIN DEVELOPMENT OTP:",

            data.otp

        );

        buildLoginOtp();

        startLoginOtpTimer();

    } catch (error) {

        console.error(

            "Resend login OTP error:",

            error

        );

        alert(

            "Cannot connect to Human API server."

        );

    }

}

/* =========================================================

   HUMAN API — DASHBOARD FUNCTIONS

========================================================= */

function openDashboardAfterAuth() {
    window.location.href = "choose-mode.html";
}

function openHumanAPIDashboard(userName = "User") {
    try {
        const account = JSON.parse(
            sessionStorage.getItem("humanApiAccount") || "{}"
        );
        account.name = account.name || userName;
        sessionStorage.setItem("humanApiAccount", JSON.stringify(account));
    } catch (error) {
        console.error("Unable to prepare dashboard account data:", error);
    }

    openDashboardAfterAuth();
}



/* =========================================================

   SIDEBAR NAVIGATION

========================================================= */

function dashboardNav(page) {

    console.log("Dashboard navigation:", page);

    if (page === "home") {

        document.querySelectorAll(".ha-nav-item")

            .forEach(item => item.classList.remove("active"));

        const homeButton =

            document.querySelector(".ha-nav-item");

        if (homeButton) {

            homeButton.classList.add("active");

        }

        openHumanAPIDashboard(

            document.getElementById("dashboardUserName")?.textContent

            || "Pranesh"

        );

        return;

    }

    if (page === "profile") {

        alert("Profile page will be connected next.");

        return;

    }

    if (page === "wallet") {

        alert("Wallet page will be connected next.");

        return;

    }

    if (page === "messages") {

        alert("Messages page will be connected next.");

        return;

    }

    if (page === "mytasks") {

        alert("My Tasks page will be connected next.");

        return;

    }

    if (page === "community") {

        alert("Community page will be connected next.");

        return;

    }

    if (page === "settings") {

        alert("Settings page will be connected next.");

        return;

    }

}



/* =========================================================

   CATEGORY

========================================================= */

function selectCategory(category) {

    if (typeof showCreateTask === "function") {

        showCreateTask();

        const textarea =

            document.getElementById("taskDescription");

        if (textarea) {

            textarea.value =

                "I need help with " +

                category.toLowerCase() +

                ". ";

        }

    } else {

        alert(

            "Create Task screen is not available yet."

        );

    }

}



/* =========================================================

   TASK SEARCH

========================================================= */

function searchDashboardTasks() {

    const search =

        document.getElementById("taskSearch");

    if (!search) return;

    const value =

        search.value.trim().toLowerCase();

    const cards =

        document.querySelectorAll(".ha-task-card");

    cards.forEach(card => {

        const text =

            card.textContent.toLowerCase();

        if (!value || text.includes(value)) {

            card.style.display = "";

        } else {

            card.style.display = "none";

        }

    });

}



/* =========================================================

   FILTER

========================================================= */

function openSearchFilters() {

    alert(

        "Task filters\n\n" +

        "• Distance\n" +

        "• Payment\n" +

        "• Urgent tasks\n" +

        "• Category\n" +

        "• Time"

    );

}



/* =========================================================

   VIEW TASK

========================================================= */

function viewTask(taskName) {

    alert(

        taskName +

        "\n\n" +

        "Task details will be connected to the Human API backend next."

    );

}



/* =========================================================

   WALLET

========================================================= */

document.addEventListener("click", function(event) {

    const target =

        event.target.closest(".withdraw-btn");

    if (!target) return;

    alert(

        "Withdrawal system will be connected to the payment backend."

    );

});



/* =========================================================

   INITIAL DASHBOARD

========================================================= */

function initializeHumanAPIDashboard() {

    const dashboard =

        document.getElementById("dashboard");

    if (!dashboard) return;

    /*

       Do not automatically show dashboard

       if the login/OTP flow is controlling

       the current screen.

    */

    console.log(

        "Human API dashboard loaded successfully."

    );

}



/* =========================================================

   START

========================================================= */

document.addEventListener(

    "DOMContentLoaded",

    initializeHumanAPIDashboard

);
