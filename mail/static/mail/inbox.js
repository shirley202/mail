
document.addEventListener('DOMContentLoaded', function() {

    // Navigation buttons
    document.querySelector('#inbox')
        .addEventListener('click', () => load_mailbox('inbox'));

    document.querySelector('#sent')
        .addEventListener('click', () => load_mailbox('sent'));

    document.querySelector('#archived')
        .addEventListener('click', () => load_mailbox('archive'));

    document.querySelector('#compose')
        .addEventListener('click', compose_email);

    // Send email form
    document.querySelector('#compose-form')
        .addEventListener('submit', send_email);

    // Load inbox by default
    load_mailbox('inbox');
});


function compose_email() {

    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#email-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'block';

    document.querySelector('#compose-recipients').value = '';
    document.querySelector('#compose-subject').value = '';
    document.querySelector('#compose-body').value = '';
}


function send_email(event) {

    event.preventDefault();

    fetch('/emails', {
        method: 'POST',
        body: JSON.stringify({
            recipients: document.querySelector('#compose-recipients').value,
            subject: document.querySelector('#compose-subject').value,
            body: document.querySelector('#compose-body').value
        })
    })
    .then(response => response.json())
    .then(result => {

        console.log(result);

        if (result.error) {
            alert(result.error);
        }
        else {
            load_mailbox('sent');
        }
    });
}


function load_mailbox(mailbox) {

    document.querySelector('#emails-view').style.display = 'block';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#email-view').style.display = 'none';

    const emailsView = document.querySelector('#emails-view');

    emailsView.innerHTML =
        `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

    fetch(`/emails/${mailbox}`)
    .then(response => response.json())
    .then(emails => {

        emails.forEach(email => {

            const div = document.createElement('div');

            div.style.border = '1px solid #ccc';
            div.style.padding = '10px';
            div.style.marginBottom = '2px';
            div.style.cursor = 'pointer';

            div.style.backgroundColor =
                email.read ? '#e6e6e6' : 'white';

            div.innerHTML = `
                <strong>${email.sender}</strong>

                <span style="margin-left:20px;">
                    ${email.subject}
                </span>

                <span style="float:right;">
                    ${email.timestamp}
                </span>
            `;

            div.addEventListener('click', () => {
                view_email(email.id, mailbox);
            });

            emailsView.append(div);
        });

    });
}


function view_email(id, mailbox) {

    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#email-view').style.display = 'block';

    fetch(`/emails/${id}`)
    .then(response => response.json())
    .then(email => {

        // Mark as read
        fetch(`/emails/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                read: true
            })
        });

        const emailView =
            document.querySelector('#email-view');

        emailView.innerHTML = `
            <strong>From:</strong> ${email.sender}<br>
            <strong>To:</strong> ${email.recipients}<br>
            <strong>Subject:</strong> ${email.subject}<br>
            <strong>Timestamp:</strong> ${email.timestamp}<br><br>

            <button
                class="btn btn-sm btn-outline-primary"
                id="reply-btn">
                Reply
            </button>

            <span id="archive-area"></span>

            <hr>

            <p>${email.body}</p>
        `;

        const archiveArea =
            document.querySelector('#archive-area');

        // Archive
        if (mailbox === 'inbox') {

            archiveArea.innerHTML = `
                <button
                    class="btn btn-sm btn-outline-secondary"
                    id="archive-btn">
                    Archive
                </button>
            `;

            document.querySelector('#archive-btn')
            .addEventListener('click', () => {

                fetch(`/emails/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        archived: true
                    })
                })
                .then(() => load_mailbox('inbox'));
            });
        }

        // Unarchive
        if (mailbox === 'archive') {

            archiveArea.innerHTML = `
                <button
                    class="btn btn-sm btn-outline-secondary"
                    id="unarchive-btn">
                    Unarchive
                </button>
            `;

            document.querySelector('#unarchive-btn')
            .addEventListener('click', () => {

                fetch(`/emails/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        archived: false
                    })
                })
                .then(() => load_mailbox('inbox'));
            });
        }

        // Reply
        document.querySelector('#reply-btn')
        .addEventListener('click', () => {

            document.querySelector('#emails-view').style.display = 'none';
            document.querySelector('#email-view').style.display = 'none';
            document.querySelector('#compose-view').style.display = 'block';

            document.querySelector('#compose-recipients').value =
                email.sender;

            if (email.subject.startsWith('Re:')) {
                document.querySelector('#compose-subject').value =
                    email.subject;
            }
            else {
                document.querySelector('#compose-subject').value =
                    `Re: ${email.subject}`;
            }

            document.querySelector('#compose-body').value =
`\n\nOn ${email.timestamp}, ${email.sender} wrote:

${email.body}
`;
        });

    });
}
