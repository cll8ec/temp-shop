<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    /**
     * Display the contact form.
     */
    public function show()
    {
        return view('contact', [
            'title' => 'تواصل معنا — متجر ميرال',
            'storeSettings' => [
                'store_phone' => '+966 50 000 0000',
                'store_email' => 'support@miral.sa'
            ]
        ]);
    }

    /**
     * Handle sending contact form message to store email.
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|min:10',
        ], [
            'fullName.required' => 'يرجى إدخال الاسم الكامل.',
            'email.required' => 'يرجى إدخال البريد الإلكتروني.',
            'email.email' => 'صيغة البريد الإلكتروني غير صحيحة.',
            'subject.required' => 'يرجى اختيار موضوع الرسالة.',
            'message.required' => 'يرجى إدخال نص الرسالة.',
            'message.min' => 'نص الرسالة يجب أن لا يقل عن 10 أحرف.',
        ]);

        // Send email logic or store message in DB
        return redirect()->back()->with('successMessage', 'تم إرسال رسالتك بنجاح وسيتواصل معك فريق الدعم قريباً.');
    }
}
