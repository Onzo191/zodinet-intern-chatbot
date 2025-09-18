export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.css",
    "./index.html"
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        'display': ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'gradient': 'gradient 8s ease infinite',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'fade-in-down': 'fadeInDown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'message-slide': 'messageSlide 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'typing-bounce': 'typingBounce 1.4s ease-in-out infinite both',
      },
      keyframes: {
        gradient: {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        },
        slideUp: {
          from: {
            opacity: '0',
            transform: 'translateY(30px) scale(0.9)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
          },
        },
        fadeInDown: {
          from: {
            opacity: '0',
            transform: 'translateY(-10px) scale(0.95)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
          },
        },
        messageSlide: {
          from: {
            opacity: '0',
            transform: 'translateY(20px) scale(0.95)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0) scale(1)',
          },
        },
        typingBounce: {
          '0%, 80%, 100%': {
            transform: 'scale(0.8)',
            opacity: '0.5',
          },
          '40%': {
            transform: 'scale(1.2)',
            opacity: '1',
          },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'widget': '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8)',
        'launcher': '0 10px 40px rgba(59, 130, 246, 0.4)',
        'launcher-hover': '0 15px 50px rgba(59, 130, 246, 0.5)',
        'message': '0 4px 15px rgba(59, 130, 246, 0.3)',
        'dropdown': '0 20px 40px -12px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: []
}