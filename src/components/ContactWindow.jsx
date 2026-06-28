const ContactWindowContent = () => (
  <div className="contact-content">
    <a className="contact-item" href="tel:+16232103930">
      <img src="/phone.png" alt="" aria-hidden="true" decoding="async" />
      <span>(623) 210-3930</span>
    </a>
    <a className="contact-item" href="mailto:royston.fernandes1609@gmail.com">
      <img src="/mail.png" alt="" aria-hidden="true" decoding="async" />
      <span>royston.fernandes1609@gmail.com</span>
    </a>
    <a
      className="contact-item"
      href="https://linkedin.com/in/royston-fernandes160900/"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img src="/linkedin.png" alt="" aria-hidden="true" decoding="async" />
      <span>LinkedIn Profile</span>
    </a>
    <a
      className="contact-item"
      href="https://github.com/royston16"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img src="/github.png" alt="" aria-hidden="true" decoding="async" />
      <span>GitHub Profile</span>
    </a>
  </div>
);

export default ContactWindowContent;
