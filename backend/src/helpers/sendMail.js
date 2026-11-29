require('dotenv').config();
const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const path = require('path');
const fs = require('fs');
const imagePath = path.join(__dirname, '../../public/images/logo_witech_new.png');

function sendMail(to, subject='Hola, bienvenido al sistema!', path, token, data,mailName) {
    const readHTMLFile = function(path, callback) {
        fs.readFile(__dirname + `/mail/${mailName}`, {encoding: 'utf-8'}, function (err, html) {
            if (err) {
                throw err;
                callback(err);
            }
            else {
                callback(null, html);
            }
        });
    };
    
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: Number(process.env.SMTP_SECURE) === true,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });

    readHTMLFile(__dirname + `/mail/${mailName}`, function(err, html) {
        const template = handlebars.compile(html);
        const replacements = {
            token: token,
            data: data
        };
        const htmlToSend = template(replacements);
        transporter.sendMail({
            from: process.env.SMTP_FROM,
            to: to,
            // bcc: 'codigos@witech.ar',
            subject: subject,
            'h:Reply-To': 'pablo@witech.ar',
            html: htmlToSend,
            attachments: [
                {
                    filename: 'logo_witech_new.png',
                    path: imagePath,
                    cid: 'logo_witech_new'
                }
            ]
        }, (err, info) => {
            if (err) {
                console.log(`Error: ${err}`);
            }
        });
        
    });

}

module.exports = sendMail