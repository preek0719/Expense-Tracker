using Microsoft.AspNetCore.Mvc;
using ExpenseTracker.Database;
using ExpenseTracker.Models;
using Microsoft.EntityFrameworkCore;
using ExpenseTracker.Models.Database;
using Microsoft.AspNetCore.Identity;
using ExpenseTracker.Models.Request;
using Microsoft.AspNetCore.Identity.UI.V4.Pages.Account.Internal;
using Microsoft.AspNetCore.Identity.Data;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Authorization;

namespace ExpenseTracker.Controllers;


[ApiController]
[Route("/users")]
public class UsersController : ControllerBase
{

    private readonly ExpenseTrackerDbContext _context;
    private UserManager<User> _userManager;

    private SignInManager<User> _signInManager;

    public UsersController(ExpenseTrackerDbContext context, UserManager<User> userManager, SignInManager<User> signInManager)
    {
        _context = context;
        _userManager = userManager;
        _signInManager = signInManager;
    }

    [HttpPost("create")]
    public async Task<ActionResult> Create([FromBody] CreateUserRequest newUser)
    {

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var user = new User
            {
                UserName = newUser.UserName,
                Email = newUser.Email,
            };

            if (await _userManager.FindByNameAsync(newUser.UserName!) != null)
            {
                return BadRequest(new { message = "Username is taken" });
            }

            else if (await _userManager.FindByEmailAsync(newUser.Email!) != null)
            {
                return BadRequest(new { message = "Email exists" });
            }


            var result = await _userManager.CreateAsync(user, newUser.Password!);
            if (result.Succeeded == false)
                {
                    return BadRequest
                    (new { message = "Password rules do not comply - Should contain 6 characters with atleast 1 uppercase, 1 lowercase, 1 non-alphanumeric and 1 number" });
                }
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }


        return StatusCode(StatusCodes.Status201Created, new { message = "User Created" });

    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest loginRequest)
    {
        var user = await _userManager.FindByEmailAsync(loginRequest.Email);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        var result = await _signInManager.PasswordSignInAsync(user,
        loginRequest.Password,
        isPersistent: false,
        lockoutOnFailure: false    
        );

        if (result.Succeeded)
        {
            return Ok(new { message = "User logged in" });
        }
        else
        {
            return Unauthorized(new { message = "Password is incorrect" });
        }
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> logout()
    {
        await _signInManager.SignOutAsync();
        return Ok(new { message = "User logged out successfully" });
    }


}