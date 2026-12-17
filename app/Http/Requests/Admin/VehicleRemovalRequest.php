<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\AdminUser;
use App\Models\Vehicle;
use Illuminate\Foundation\Http\FormRequest;

/**
 * „Fahrzeug entfernen“ (Admin 2.1, item 3; B3, D-537): nothing to fill in — the car is the route's. Authorised as removing the
 * vehicle (VehiclePolicy::delete); whether this car may go is the controller's question, asked under a lock
 * (VehicleCorrection::removal).
 */
class VehicleRemovalRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user('admin');
        $vehicle = $this->route('vehicle');

        return $user instanceof AdminUser && $vehicle instanceof Vehicle && $user->can('delete', $vehicle);
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [];
    }

    public function admin(): AdminUser
    {
        $user = $this->user('admin');

        abort_unless($user instanceof AdminUser, 403);

        return $user;
    }
}
