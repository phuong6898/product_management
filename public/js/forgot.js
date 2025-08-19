document.addEventListener('DOMContentLoaded', function() {
	const sendBtn = document.getElementById('sendBtn');
	const msg = document.getElementById('msg');
	const input = document.getElementById('identifier');
	if (!sendBtn || !input) return;

	sendBtn.addEventListener('click', async function() {
		const identifier = input.value.trim();
		if (!identifier) {
			msg.className = 'msg error';
			msg.textContent = 'Vui lòng nhập username hoặc email';
			return;
		}
		sendBtn.disabled = true;
		sendBtn.textContent = 'Đang gửi...';
		try {
			const res = await fetch('/auth/forgot-password', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ identifier })
			});
			await res.json();
			msg.className = 'msg success';
			msg.textContent = 'Nếu thông tin tồn tại, mã OTP đã được gửi.';
			setTimeout(() => {
				window.location.href = 'verify-otp.html?identifier=' + encodeURIComponent(identifier);
			}, 1000);
		} catch (e) {
			msg.className = 'msg error';
			msg.textContent = 'Lỗi gửi yêu cầu';
		} finally {
			sendBtn.disabled = false;
			sendBtn.textContent = 'Gửi mã OTP';
		}
	});
});
