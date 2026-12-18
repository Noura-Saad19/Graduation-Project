<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * A message from the contact form, sent from the application's own mailbox so
 * the reply goes to whoever filled the form.
 */
class ContactMessage extends Mailable
{
    use Queueable, SerializesModels;

    /** @var string */
    public $senderName;

    /** @var string */
    public $senderEmail;

    /** @var string */
    public $subjectLine;

    /** @var string */
    public $bodyText;

    public function __construct($senderName, $senderEmail, $subjectLine, $bodyText)
    {
        $this->senderName = $senderName;
        $this->senderEmail = $senderEmail;
        $this->subjectLine = $subjectLine;
        $this->bodyText = $bodyText;

        // Set here rather than in build(), so the reply address is on the
        // message itself from the moment it exists.
        $this->replyTo($senderEmail, $senderName);
        $this->subject($subjectLine);
    }

    public function build()
    {
        return $this->view('emails.contact');
    }
}
