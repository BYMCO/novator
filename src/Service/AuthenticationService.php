<?php

namespace App\Service;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthenticationService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private string $jwtSecret,
    ) {
    }

    /**
     * Authenticate user by face ID (base64 encoded face image/data)
     */
    public function authenticateByFace(string $faceData): ?User
    {
        // Hash face data to match stored face ID
        $faceId = hash('sha256', $faceData);
        
        $user = $this->entityManager->getRepository(User::class)
            ->findOneBy(['faceId' => $faceId, 'isActive' => true]);

        return $user;
    }

    /**
     * Generate JWT token for user
     */
    public function generateToken(User $user, int $expiryHours = 24): string
    {
        $issuedAt = time();
        $expire = $issuedAt + (3600 * $expiryHours);

        $payload = [
            'iat' => $issuedAt,
            'exp' => $expire,
            'user_id' => $user->getId(),
            'email' => $user->getEmail(),
            'cooperative_id' => $user->getCooperative()->getId(),
            'roles' => $user->getRoles(),
        ];

        return JWT::encode($payload, $this->jwtSecret, 'HS256');
    }

    /**
     * Verify and decode JWT token
     */
    public function verifyToken(string $token): ?array
    {
        try {
            $decoded = JWT::decode($token, new Key($this->jwtSecret, 'HS256'));
            return (array) $decoded;
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Register a new face for existing user
     */
    public function registerFaceId(User $user, string $faceData): bool
    {
        $faceId = hash('sha256', $faceData);
        
        // Check if face is already registered
        $existing = $this->entityManager->getRepository(User::class)
            ->findOneBy(['faceId' => $faceId]);
        
        if ($existing && $existing->getId() !== $user->getId()) {
            return false; // Face already registered to another user
        }

        $user->setFaceId($faceId);
        $this->entityManager->flush();
        
        return true;
    }
}
