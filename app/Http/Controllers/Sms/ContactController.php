<?php
namespace App\Http\Controllers\Sms;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $contacts = Contact::query()->where('user_id', Auth::id());
        if ($q !== '') {
            $contacts->where(fn($query) => $query
                ->where('name', 'ilike', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $q).'%')
                ->orWhere('phone', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $q).'%'));
        }
        return Inertia::render('sms/contacts', [
            'contacts' => $contacts->orderBy('name')->paginate(12)->withQueryString(),
            'search' => $q,
            'flash' => ['success' => session('success'), 'error' => session('error')],
        ]);
    }

    private function validated(Request $request, ?Contact $contact = null)
    {
        $data = $request->validate([
            'name' => ['required','string','max:100'],
            'phone' => ['required','string','max:35'],
            'notes' => ['nullable','string','max:250'],
        ]);
        $phone = preg_replace('/[\s()\-]/u', '', $data['phone']);
        if (preg_match('/^9\d{8}$/', $phone)) {
            $phone = '+51'.$phone;
        }
        if (!preg_match('/^\+[1-9]\d{7,14}$/', $phone)) {
            throw ValidationException::withMessages(['phone' => 'Número inválido.']);
        }
        $existing = Contact::query()->where('user_id', Auth::id())->where('phone', $phone);
        if ($contact) {
            $existing->where('id', '!=', $contact->id);
        }
        if ($existing->exists()) {
            throw ValidationException::withMessages(['phone' => 'Ese número ya está registrado.']);
        }
        $data['phone'] = $phone;
        return $data;
    }

    public function store(Request $request)
    {
        Contact::create(array_merge($this->validated($request), ['user_id' => Auth::id()]));
        return redirect()->route('contacts.index')->with('success', 'Contacto registrado.');
    }

    public function edit(Contact $contact): Response
    {
        abort_unless((int) $contact->user_id === (int) Auth::id(), 403);
        return Inertia::render('sms/contact-edit', ['contact' => $contact->only(['id','name','phone','notes'])]);
    }

    public function update(Request $request, Contact $contact)
    {
        abort_unless((int) $contact->user_id === (int) Auth::id(), 403);
        $contact->update($this->validated($request, $contact));
        return redirect()->route('contacts.index')->with('success', 'Contacto actualizado.');
    }

    public function destroy(Contact $contact)
    {
        abort_unless((int) $contact->user_id === (int) Auth::id(), 403);
        $contact->delete();
        return redirect()->route('contacts.index')->with('success', 'Contacto eliminado.');
    }
}
