(function () {
  function showToast(message, variant) {
    const container = document.getElementById('toastContainer');
    if (!container || !message) return;

    const toastId = `toast-${Date.now()}`;
    const bgClass = variant === 'danger' ? 'text-bg-danger' : variant === 'warning' ? 'text-bg-warning' : 'text-bg-primary';
    const html = `
      <div id="${toastId}" class="toast align-items-center ${bgClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>`;

    container.insertAdjacentHTML('beforeend', html);
    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl, { delay: 3500 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }

  function bindDeleteModal() {
    const modalEl = document.getElementById('deleteConfirmModal');
    const form = document.getElementById('deleteConfirmForm');
    const label = document.getElementById('deleteConfirmLabel');
    if (!modalEl || !form) return;

    document.addEventListener('click', function (event) {
      const target = event.target.closest('[data-delete-url]');
      if (!target) return;

      event.preventDefault();
      form.action = target.getAttribute('data-delete-url');
      if (label) {
        const entity = target.getAttribute('data-delete-title') || 'mục này';
        const name = target.getAttribute('data-delete-name') || '';
        label.textContent = name ? `Xác nhận xóa ${entity.toLowerCase()} "${name}"?` : `Xác nhận xóa ${entity.toLowerCase()}?`;
      }

      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
    });
  }

  function bindLoadingForms() {
    document.querySelectorAll('form[data-loading-form]').forEach((form) => {
      form.addEventListener('submit', function () {
        const submitButtons = form.querySelectorAll('button[type="submit"], input[type="submit"]');
        submitButtons.forEach((btn) => {
          if (btn.dataset.originalHtml) return;
          btn.dataset.originalHtml = btn.innerHTML || btn.value || '';
          btn.disabled = true;
          if (btn.tagName === 'BUTTON') {
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Đang xử lý...';
          } else {
            btn.value = 'Đang xử lý...';
          }
        });
      });
    });
  }

  function bindPasswordToggle() {
    document.querySelectorAll('[data-toggle-password]').forEach((button) => {
      button.addEventListener('click', () => {
        const targetId = button.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        button.querySelector('i')?.classList.toggle('fa-eye');
        button.querySelector('i')?.classList.toggle('fa-eye-slash');
      });
    });
  }

  function bindSidebarToggle() {
    const toggle = document.querySelector('[data-sidebar-toggle]');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('sidebar-collapsed');
    });
  }

  function runToastFromData() {
    const toastKey = document.body?.dataset?.toast;
    const errorKey = document.body?.dataset?.error;
    const messages = {
      login_success: { message: 'Đăng nhập thành công.', variant: 'primary' },
      logout_success: { message: 'Đã đăng xuất.', variant: 'primary' },
      student_created: { message: 'Đã thêm sinh viên.', variant: 'primary' },
      student_updated: { message: 'Đã cập nhật sinh viên.', variant: 'primary' },
      student_deleted: { message: 'Đã xóa sinh viên.', variant: 'danger' },
      department_created: { message: 'Đã thêm khoa.', variant: 'primary' },
      department_updated: { message: 'Đã cập nhật khoa.', variant: 'primary' },
      department_deleted: { message: 'Đã xóa khoa.', variant: 'danger' },
      department_has_links: { message: 'Không thể xóa khoa vì còn dữ liệu liên kết.', variant: 'warning' },
      class_created: { message: 'Đã thêm lớp.', variant: 'primary' },
      class_updated: { message: 'Đã cập nhật lớp.', variant: 'primary' },
      class_deleted: { message: 'Đã xóa lớp.', variant: 'danger' },
      class_has_students: { message: 'Không thể xóa lớp vì còn sinh viên đang học.', variant: 'warning' },
      profile_updated: { message: 'Đã cập nhật hồ sơ.', variant: 'primary' },
      password_changed: { message: 'Đã đổi mật khẩu.', variant: 'primary' }
    };

    if (toastKey && messages[toastKey]) {
      showToast(messages[toastKey].message, messages[toastKey].variant);
    }

    if (errorKey) {
      const errors = {
        unauthorized: 'Vui lòng đăng nhập để tiếp tục.',
        forbidden: 'Bạn không có quyền truy cập chức năng này.'
      };
      if (errors[errorKey]) {
        showToast(errors[errorKey], 'danger');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindDeleteModal();
    bindLoadingForms();
    bindPasswordToggle();
    bindSidebarToggle();
    runToastFromData();
  });
})();
