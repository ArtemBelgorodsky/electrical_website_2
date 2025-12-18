// Мобильное меню
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.textContent = navMenu.classList.contains('active') ? '✖' : '☰';
  });
}

// Подсветка активного пункта меню
function setActiveMenuItem() {
  const currentPath = window.location.pathname;
  const menuItems = document.querySelectorAll('.nav-menu a');

  menuItems.forEach((item) => {
    const href = item.getAttribute('href');
    if (href && currentPath.includes(href)) {
      item.classList.add('active');
    }
  });
}

// Загрузка header и footer
async function loadHeaderFooter() {
  try {
    // Загрузка header
    const headerResponse = await fetch('includes/header.html');
    if (headerResponse.ok) {
      const headerContent = await headerResponse.text();
      const headerElement = document.getElementById('header');
      if (headerElement) {
        headerElement.innerHTML = headerContent;
      }
    }

    // Загрузка footer
    const footerResponse = await fetch('includes/footer.html');
    if (footerResponse.ok) {
      const footerContent = await footerResponse.text();
      const footerElement = document.getElementById('footer');
      if (footerElement) {
        footerElement.innerHTML = footerContent;
      }
    }

    // Инициализация после загрузки header
    setActiveMenuItem();
    initHamburger();
  } catch (error) {
    console.error('Ошибка загрузки header/footer:', error);
  }
}

// Инициализация гамбургер-меню (если header загружается динамически)
function initHamburger() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      hamburger.textContent = navMenu.classList.contains('active') ? '✖' : '☰';
    });
  }
}

// Модальные окна
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    // Если это модальное окно калькулятора, сбрасываем форму и обновляем стоимость
    if (modalId === 'calcModal') {
      const form = modal.querySelector('form');
      if (form) {
        form.reset();
      }
      calculateCost();
    }
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';

    // Сбрасываем стоимость при закрытии модального окна калькулятора
    if (modalId === 'calcModal') {
      const costValue = document.getElementById('costValue');
      if (costValue) {
        costValue.textContent = `от 0 ₽ (выберите услугу)`;
        costValue.style.color = '#999';
        costValue.style.fontWeight = 'normal';
      }
    }
  }
}

// Закрытие модального окна по клику вне контента
window.addEventListener('click', (event) => {
  const modals = document.querySelectorAll('.modal');
  modals.forEach((modal) => {
    if (event.target === modal) {
      closeModal(modal.id);
    }
  });
});

// Калькулятор стоимости
function calculateCost() {
  const serviceType =
    document.getElementById('serviceType') ||
    document.getElementById('serviceSelect');
  const checkboxes = document.querySelectorAll(
    '.checkbox-group input[type="checkbox"], .checkbox-row input[type="checkbox"]'
  );
  let baseCost = 0;

  if (!serviceType) return;

  switch (serviceType.value) {
    case 'rozetka':
      baseCost = 500;
      break;
    case 'provodka':
      baseCost = 15000;
      break;
    case 'switch':
      baseCost = 400;
      break;
    case 'light':
      baseCost = 800;
      break;
    default:
      // Если услуга не выбрана, показываем минимальную стоимость
      baseCost = 0;
  }

  let total = baseCost;

  checkboxes.forEach((checkbox) => {
    if (checkbox.checked) {
      if (checkbox.value === 'cable') {
        total += Math.round(total * 0.2);
      } else if (checkbox.value === 'urgent') {
        total += Math.round(total * 0.3);
      }
    }
  });

  const costValue = document.getElementById('costValue');
  if (costValue) {
    // Добавляем анимацию исчезновения
    costValue.style.opacity = '0';
    costValue.style.transform = 'translateY(-5px)';

    setTimeout(() => {
      if (baseCost === 0) {
        costValue.textContent = `от 0 ₽ (выберите услугу)`;
        costValue.style.color = '#999';
        costValue.style.fontWeight = 'normal';
      } else {
        costValue.textContent = `от ${total} ₽`;
        costValue.style.color = '#2e7d32';
        costValue.style.fontWeight = 'bold';
      }

      // Добавляем анимацию появления
      costValue.style.opacity = '1';
      costValue.style.transform = 'translateY(0)';
      costValue.style.transition =
        'opacity 0.3s ease, transform 0.3s ease, color 0.3s ease';
    }, 100);
  }
}

// Валидация форм
function validateForm(event) {
  event.preventDefault();

  const form = event.target;
  const phoneInput = form.querySelector('#phone');
  const fioInput = form.querySelector('#fio');
  const serviceSelect = form.querySelector('#serviceSelect');

  let isValid = true;

  if (fioInput) {
    if (fioInput.value.trim() === '') {
      showError(fioInput, 'Введите ФИО');
      isValid = false;
    } else {
      clearError(fioInput);
    }
  }

  if (phoneInput) {
    const phoneValue = phoneInput.value.replace(/\D/g, '');
    if (phoneValue.length < 11) {
      showError(phoneInput, 'Введите корректный номер телефона');
      isValid = false;
    } else {
      clearError(phoneInput);
    }
  }

  // Проверяем выбор услуги в модальном окне
  if (serviceSelect) {
    if (serviceSelect.value === '') {
      showError(serviceSelect, 'Выберите тип услуги');
      serviceSelect.style.border = '2px solid var(--danger)';
      isValid = false;
    } else {
      clearError(serviceSelect);
      serviceSelect.style.border = '1px solid var(--border-color)';
    }
  }

  if (isValid) {
    alert('Спасибо за заявку! Мы свяжемся с вами в ближайшее время.');
    form.reset();
    if (form.closest('.modal')) {
      closeModal(form.closest('.modal').id);
    }
  }

  return false;
}

function showError(input, message) {
  clearError(input);
  input.style.borderColor = 'var(--danger)';

  const error = document.createElement('div');
  error.className = 'error-message';
  error.textContent = message;
  error.style.color = 'var(--danger)';
  error.style.fontSize = '0.9rem';
  error.style.marginTop = '5px';

  input.parentNode.appendChild(error);
}

function clearError(input) {
  input.style.borderColor = 'var(--border-color)';
  const error = input.parentNode.querySelector('.error-message');
  if (error) {
    error.remove();
  }
}

// Фильтр портфолио
function initPortfolioFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.service-card');

  if (filterButtons.length > 0 && portfolioItems.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        // Удаляем активный класс у всех кнопок
        filterButtons.forEach((btn) => btn.classList.remove('active'));
        // Добавляем активный класс текущей кнопке
        button.classList.add('active');

        const filter = button.dataset.filter;

        portfolioItems.forEach((item) => {
          if (filter === 'all' || item.dataset.category === filter) {
            item.style.display = 'block';
            item.style.animation = 'fadeIn 0.5s ease';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }
}

// Портфолио модальное окно
function openPortfolioModal(title, description, images) {
  const modal = document.getElementById('portfolioModal');
  const modalTitle = document.getElementById('portfolioModalTitle');
  const modalImages = document.getElementById('portfolioModalImages');
  const modalDescription = document.getElementById('portfolioModalDescription');

  if (modal && modalTitle && modalImages && modalDescription) {
    modalTitle.textContent = title;
    modalDescription.textContent = description;

    modalImages.innerHTML = '';
    if (images && Array.isArray(images)) {
      images.forEach((imgSrc) => {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = title;
        img.style.width = '100%';
        img.style.height = '300px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '8px';
        img.style.marginBottom = '15px';
        modalImages.appendChild(img);
      });
    }

    openModal('portfolioModal');
  }
}

// Открытие модального окна калькулятора с предустановленной услугой
function openCalcModal(serviceName) {
  const modal = document.getElementById('calcModal');
  const modalTitle = document.getElementById('calcModalTitle');

  if (modalTitle) {
    modalTitle.textContent = `Рассчитать стоимость: ${serviceName}`;
  }

  openModal('calcModal');
}

// Инициализация обработчиков событий для модального окна калькулятора
function initCalcModalEvents() {
  const serviceSelect = document.getElementById('serviceSelect');
  const checkboxes = document.querySelectorAll(
    '.checkbox-row input[type="checkbox"]'
  );

  if (serviceSelect) {
    serviceSelect.addEventListener('change', calculateCost);
  }

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener('change', calculateCost);
  });

  // Добавляем обработчик для обновления стоимости при изменении формы в модальном окне
  const modalForm = document.querySelector('#calcModal form');
  if (modalForm) {
    modalForm.addEventListener('input', calculateCost);
    modalForm.addEventListener('change', calculateCost);
  }
}

// Инициализация обработчиков событий для основного калькулятора на главной странице
function initMainCalculatorEvents() {
  const serviceType = document.getElementById('serviceType');
  const checkboxes = document.querySelectorAll(
    '.checkbox-row input[type="checkbox"]'
  );

  if (serviceType) {
    serviceType.addEventListener('change', calculateCost);
  }

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener('change', calculateCost);
  });

  // Добавляем обработчик для обновления стоимости при изменении формы
  const form = document.querySelector('.calculator-form');
  if (form) {
    form.addEventListener('input', calculateCost);
  }

  // Добавляем обработчик для обновления стоимости при изменении формы в основном калькуляторе
  const mainForm = document.querySelector('.calculator-form');
  if (mainForm) {
    mainForm.addEventListener('change', calculateCost);
  }
}

// Телефонная маска
function initPhoneMask() {
  const phoneInputs = document.querySelectorAll('input[type="tel"]');

  phoneInputs.forEach((input) => {
    input.addEventListener('input', function () {
      let value = this.value.replace(/\D/g, '');

      if (value.length > 0) {
        value = value.slice(0, 11);

        if (value.length === 11) {
          this.value = `+7 (${value.slice(1, 4)}) ${value.slice(
            4,
            7
          )}-${value.slice(7, 9)}-${value.slice(9)}`;
        } else if (value.length > 1) {
          this.value = `+7 (${value.slice(1, 4)}) ${value.slice(
            4,
            7
          )}-${value.slice(7, 9)}`;
        } else {
          this.value = '+7 (';
        }
      } else {
        this.value = '+7 (';
      }
    });

    // Устанавливаем начальное значение
    if (!input.value) {
      input.value = '+7 (';
    }
  });
}

// Плавное появление элементов при скролле
function initScrollAnimation() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    },
    {
      threshold: 0.1,
    }
  );

  document
    .querySelectorAll('.advantage-card, .service-card, .service-item')
    .forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
}

// Регистрация сервис-воркера
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => console.log('SW registered'))
      .catch((error) => console.log('SW registration failed'));
  });
}

// Инициализация всех функций
document.addEventListener('DOMContentLoaded', () => {
  // Загружаем header и footer
  loadHeaderFooter();

  // Инициализируем функции
  initPortfolioFilter();
  initPhoneMask();
  initScrollAnimation();
  initCalcModalEvents();
  initMainCalculatorEvents();

  // Устанавливаем активный пункт меню
  setActiveMenuItem();

  // Инициализируем калькулятор
  calculateCost();

  // Обновляем стоимость при загрузке страницы
  setTimeout(() => {
    calculateCost();
  }, 100);

  // Обработчик изменения размера окна для адаптивности
  window.addEventListener('resize', () => {
    const navMenu = document.querySelector('.nav-menu');
    if (window.innerWidth > 768 && navMenu) {
      navMenu.classList.remove('active');
      const hamburger = document.querySelector('.hamburger');
      if (hamburger) {
        hamburger.textContent = '☰';
      }
    }

    // Обновляем стоимость при изменении размера окна
    calculateCost();
  });
});

// Модальное окно для увеличения изображения
function openImageModal(src) {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');

  if (modal && modalImg) {
    modalImg.src = src;
    openModal('imageModal');
  }
}

// Экспортируем функции для использования в HTML
window.openModal = openModal;
window.closeModal = closeModal;
window.validateForm = validateForm;
window.calculateCost = calculateCost;
window.openPortfolioModal = openPortfolioModal;
window.openCalcModal = openCalcModal;
window.openImageModal = openImageModal;
window.initCalcModalEvents = initCalcModalEvents;
window.initMainCalculatorEvents = initMainCalculatorEvents;
