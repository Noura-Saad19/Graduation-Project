<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The roles an account can sign in with.
 *
 * A doctor is the default: everyone in the doctors table teaches, and the two
 * dashboards that see the whole college are the exception. The exception is
 * named by the address the account signs in with, because nothing else in the
 * data tells the two apart.
 */
class Roles
{
    public const QA = 'qa';

    public const DEAN = 'dean';

    public const DOCTOR = 'doctor';

    /** The addresses that are not plain doctors, and the role each one gets. */
    public const BY_EMAIL = [
        'qa.demo@fci-cu.edu.eg' => self::QA,
        'dean.demo@fci-cu.edu.eg' => self::DEAN,
    ];

    /**
     * Put the known accounts back into their roles.
     *
     * The warehouse import replaces the doctors rows, and the rows it writes
     * carry no role, so the column default makes every account a doctor again.
     * This runs after the import so the QA and dean dashboards survive it.
     */
    public static function restoreKnownAccounts(): void
    {
        // Before the role migration has run the column is not there yet, and an
        // import can run first: skip rather than fail.
        if (! Schema::hasColumn('doctors', 'role')) {
            return;
        }

        foreach (self::BY_EMAIL as $email => $role) {
            DB::table('doctors')->where('email', $email)->update(['role' => $role]);
        }
    }
}
