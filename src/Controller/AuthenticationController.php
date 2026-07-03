<?php

namespace App\Controller;

use App\Service\AuthenticationService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/auth', name: 'api_auth')]
class AuthenticationController extends AbstractController
{
    public function __construct(
        private AuthenticationService $authService,
    ) {
    }

    #[Route('/face-login', name: 'face_login', methods: ['POST'])]
    public function faceLogin(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!isset($data['face_data'])) {
            return $this->json([
                'error' => 'face_data is required',
            ], 400);
        }

        $user = $this->authService->authenticateByFace($data['face_data']);

        if (!$user) {
            return $this->json([
                'error' => 'Face not recognized or user inactive',
            ], 401);
        }

        $token = $this->authService->generateToken($user);

        return $this->json([
            'token' => $token,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'first_name' => $user->getFirstName(),
                'last_name' => $user->getLastName(),
                'cooperative_id' => $user->getCooperative()->getId(),
                'cooperative_name' => $user->getCooperative()->getName(),
            ],
        ]);
    }

    #[Route('/register-face', name: 'register_face', methods: ['POST'])]
    public function registerFace(Request $request): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'error' => 'Unauthorized',
            ], 401);
        }

        $data = json_decode($request->getContent(), true);

        if (!isset($data['face_data'])) {
            return $this->json([
                'error' => 'face_data is required',
            ], 400);
        }

        $success = $this->authService->registerFaceId($user, $data['face_data']);

        if (!$success) {
            return $this->json([
                'error' => 'Face already registered to another user',
            ], 409);
        }

        return $this->json([
            'success' => true,
            'message' => 'Face registered successfully',
        ]);
    }

    #[Route('/verify-token', name: 'verify_token', methods: ['GET'])]
    public function verifyToken(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'error' => 'Unauthorized',
            ], 401);
        }

        return $this->json([
            'valid' => true,
            'user_id' => $user->getId(),
            'email' => $user->getEmail(),
        ]);
    }
}
