document.querySelector("header img").addEventListener("click", function () {
  document.querySelector("header ul").classList.toggle("show");
});

const form = document.getElementById("contact-form");
const result = document.getElementById("form-result");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", function (e) {
  e.preventDefault(); // منع المتصفح من الانتقال لصفحة تانية

  // تعطيل الزرار مؤقتاً وتغيير النص عشان المستخدم يعرف إنه جاري الإرسال
  submitBtn.disabled = true;
  submitBtn.innerText = "جاري الإرسال...";

  result.style.display = "block";
  result.style.color = "#007bff"; // لون أزرق أثناء الإرسال
  result.innerText = "جاري إرسال رسالتك...";

  // تحضير البيانات للإرسال
  const formData = new FormData(form);
  const object = Object.fromEntries(formData);
  const json = JSON.stringify(object);

  // إرسال طلب POST لـ Web3Forms
  fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: json,
  })
    .then(async (response) => {
      let jsonResponse = await response.json();
      if (response.status == 200) {
        // نجاح الإرسال
        result.style.color = "green";
        result.innerText = "تم إرسال رسالتك بنجاح! شكراً لك.";
        form.reset(); // تصفير حقول الإدخال
      } else {
        // فشل بسبب مشكلة من السيرفر
        result.style.color = "red";
        result.innerText =
          jsonResponse.message || "حدث خطأ أثناء الإرسال، جرب تاني.";
      }
    })
    .catch((error) => {
      // فشل بسبب انقطاع الإنترنت أو مشكلة بالشبكة
      result.style.color = "red";
      result.innerText = "عذراً، فشل الاتصال بالسيرفر. تحقق من الإنترنت.";
    })
    .then(function () {
      // إعادة الزرار لحالته الأصلية بعد الانتهاء
      submitBtn.disabled = false;
      submitBtn.innerText = "ارسال";

      // إخفاء رسالة النجاح/الخطأ تلقائياً بعد 5 ثواني
      setTimeout(() => {
        result.style.display = "none";
      }, 5000);
    });
});
